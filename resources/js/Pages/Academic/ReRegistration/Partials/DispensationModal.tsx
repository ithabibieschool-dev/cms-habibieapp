import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';

interface StudentData {
    id: number;
    name: string;
    nis: string;
    nisn?: string | null;
    gender: string;
    photo_url?: string | null;
}

export interface ReRegistrationItem {
    id: number;
    student_id: number;
    student?: StudentData | null;
    from_class?: string | null;
    to_class?: string | null;
    academic_status: string;
    financial_status: 'cleared' | 'pending' | 'dispensation';
    unpaid_invoices_count: number;
    total_arrears_amount: number;
    dispensation_reason?: string | null;
    dispensation_document_url?: string | null;
    dispensation_target_date?: string | null;
    approved_by?: string | null;
    approved_at?: string | null;
    registration_status: 'draft' | 'ready_for_class' | 'completed' | 'cancelled';
    notes?: string | null;
}

interface Props {
    show: boolean;
    onClose: () => void;
    reRegistration: ReRegistrationItem | null;
}

export default function DispensationModal({ show, onClose, reRegistration }: Props) {
    if (!reRegistration) return null;

    const { data, setData, post, processing, errors, reset } = useForm<{
        dispensation_reason: string;
        dispensation_target_date: string;
        dispensation_document: File | null;
        notes: string;
    }>({
        dispensation_reason: reRegistration.dispensation_reason || '',
        dispensation_target_date: reRegistration.dispensation_target_date || '',
        dispensation_document: null,
        notes: reRegistration.notes || '',
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('student-re-registrations.dispensation', reRegistration.id), {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div>
                        <h2 className="text-base font-bold text-gray-900">
                            📝 Pengajuan Dispensasi Daftar Ulang
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Jalur kesepakatan komitmen pelunasan tunggakan SPP dengan persetujuan pimpinan.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-lg leading-none"
                    >
                        &times;
                    </button>
                </div>

                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                    <span className="text-amber-600 text-xl">⚠️</span>
                    <div className="text-xs text-amber-900">
                        <p className="font-semibold">{reRegistration.student?.name} (NIS: {reRegistration.student?.nis})</p>
                        <p className="mt-0.5">
                            Total Tunggakan: <span className="font-bold text-rose-700">{formatCurrency(reRegistration.total_arrears_amount)}</span> ({reRegistration.unpaid_invoices_count} lembar tagihan belum lunas).
                        </p>
                    </div>
                </div>

                <div className="mt-4 space-y-4">
                    <div>
                        <InputLabel htmlFor="dispensation_reason" value="Alasan Pertimbangan Dispensasi *" />
                        <textarea
                            id="dispensation_reason"
                            value={data.dispensation_reason}
                            onChange={(e) => setData('dispensation_reason', e.target.value)}
                            placeholder="Contoh: Orang tua mengalami kendala sementara, menunggu transfer gaji tanggal 25."
                            rows={3}
                            className="mt-1 block w-full rounded-xl border-gray-200 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500"
                            required
                        />
                        <InputError message={errors.dispensation_reason} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="dispensation_target_date" value="Tanggal Janji / Komitmen Pelunasan *" />
                        <TextInput
                            id="dispensation_target_date"
                            type="date"
                            value={data.dispensation_target_date}
                            onChange={(e) => setData('dispensation_target_date', e.target.value)}
                            className="mt-1 block w-full text-xs"
                            required
                        />
                        <InputError message={errors.dispensation_target_date} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="dispensation_document" value="Surat Pernyataan / Komitmen Orang Tua (PDF / Foto)" />
                        <input
                            id="dispensation_document"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => setData('dispensation_document', e.target.files ? e.target.files[0] : null)}
                            className="mt-1 block w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                        <p className="text-[11px] text-gray-400 mt-1">Maksimal 5MB. Unggah surat pernyataan bertandatangan atau bermeterai.</p>
                        {reRegistration.dispensation_document_url && (
                            <div className="mt-1">
                                <a
                                    href={reRegistration.dispensation_document_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1"
                                >
                                    📄 Lihat Berkas Dispensasi Saat Ini
                                </a>
                            </div>
                        )}
                        <InputError message={errors.dispensation_document} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="notes" value="Catatan Tambahan Petugas" />
                        <TextInput
                            id="notes"
                            type="text"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder="Catatan verifikasi telepon atau hasil audiensi"
                            className="mt-1 block w-full text-xs"
                        />
                        <InputError message={errors.notes} className="mt-1" />
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
                    <SecondaryButton onClick={onClose} disabled={processing}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton disabled={processing} className="bg-indigo-600 hover:bg-indigo-700">
                        {processing ? 'Menyimpan...' : 'Simpan Pengajuan Dispensasi'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

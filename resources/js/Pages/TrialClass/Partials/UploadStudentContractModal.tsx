import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { TrialClassOfferItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler, useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    offer: TrialClassOfferItem | null;
    classes: Array<{ id: number; name: string; grade_level_id: number; capacity: number }>;
}

export default function UploadStudentContractModal({ show, onClose, offer, classes }: Props) {
    const form = useForm<{
        school_class_id: string;
        student_contract_file: File | null;
    }>({
        school_class_id: '',
        student_contract_file: null,
    });

    useEffect(() => {
        if (offer) {
            const defaultClassId =
                offer.target_school_class_id ||
                classes.find((c) => c.grade_level_id === offer.trial_class?.target_grade_level_id)?.id ||
                classes[0]?.id ||
                '';
            form.setData({
                school_class_id: defaultClassId ? String(defaultClassId) : '',
                student_contract_file: null,
            });
            form.clearErrors();
        }
    }, [offer]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (!offer) return;
        form.post(route('trial-classes.offers.upload-student-contract', offer.id), {
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={submit} className="p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div>
                        <h2 className="text-base font-bold text-emerald-900">
                            Upload Kontrak Siswa Bertandatangan
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Calon Siswa: <strong>{offer?.trial_class?.student_name}</strong> | No. Penawaran: {offer?.offer_number}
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

                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
                    <div className="font-bold">Konfirmasi Penerimaan Resmi ke Buku Induk Siswa:</div>
                    <p className="text-slate-700 leading-relaxed">
                        Setelah berkas <strong>Kontrak Siswa</strong> yang telah ditandatangani diunggah, siswa akan{' '}
                        <strong>resmi diterima</strong>, mendapatkan NIS, masuk ke <strong>Buku Induk Siswa</strong>, dan tagihan/pembayaran awal otomatis diterbitkan.
                    </p>
                    {offer && (
                        <div className="pt-1">
                            <a
                                href={route('trial-classes.offers.print-contract', offer.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-[11px] transition"
                            >
                                📄 Cetak / Unduh Draft Kontrak Siswa &rarr;
                            </a>
                        </div>
                    )}
                </div>

                <div>
                    <InputLabel value="Rombongan Belajar (Kelas) *" />
                    <select
                        value={form.data.school_class_id}
                        onChange={(e) => form.setData('school_class_id', e.target.value)}
                        className="w-full text-xs rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500 mt-1"
                        required
                    >
                        <option value="">-- Pilih Rombel Kelas --</option>
                        {classes.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name} (Kapasitas: {c.capacity})
                            </option>
                        ))}
                    </select>
                    <InputError message={form.errors.school_class_id} className="mt-1" />
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1">
                        <InputLabel value="Berkas Kontrak Siswa Bertandatangan *" />
                        <span className="text-[10px] text-slate-400">PDF, JPG, PNG (Maks 5 MB)</span>
                    </div>
                    <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        required
                        onChange={(e) => form.setData('student_contract_file', e.target.files?.[0] || null)}
                        className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 border border-slate-200 rounded-xl p-1.5"
                    />
                    <InputError message={form.errors.student_contract_file} className="mt-1" />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={form.processing || !form.data.student_contract_file}
                        className="bg-emerald-600 hover:bg-emerald-700"
                    >
                        {form.processing ? 'Memproses...' : 'Simpan Kontrak & Terima ke Buku Induk'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

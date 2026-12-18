import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { useForm } from '@inertiajs/react';
import React from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
}

export default function ParentInquiryModal({ show, onClose }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        parent_name: '',
        parent_phone: '',
        parent_address: '',
        parent_email: '',
        student_name: '',
        child_interests_notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('trial-classes.inquiries.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="lg">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Catat Orang Tua Minat Daftar (Pre-Registrasi)
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Simpan kontak awal orang tua untuk dihubungi lebih lanjut sebelum masuk ke Funnel Pendaftaran Baru.
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-lg">
                        &times;
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Nama Orang Tua / Wali *</label>
                        <input
                            type="text"
                            required
                            value={data.parent_name}
                            onChange={(e) => setData('parent_name', e.target.value)}
                            placeholder="Contoh: Ibu Rina Kartika"
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                        {errors.parent_name && <p className="text-rose-600 text-[11px] mt-1">{errors.parent_name}</p>}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">No. Telepon / WhatsApp *</label>
                        <input
                            type="text"
                            required
                            value={data.parent_phone}
                            onChange={(e) => setData('parent_phone', e.target.value)}
                            placeholder="Contoh: 081234567890"
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                        {errors.parent_phone && <p className="text-rose-600 text-[11px] mt-1">{errors.parent_phone}</p>}
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap *</label>
                        <textarea
                            rows={2}
                            required
                            value={data.parent_address}
                            onChange={(e) => setData('parent_address', e.target.value)}
                            placeholder="Alamat domisili orang tua..."
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                        {errors.parent_address && <p className="text-rose-600 text-[11px] mt-1">{errors.parent_address}</p>}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Orang Tua (Opsional)</label>
                        <input
                            type="email"
                            value={data.parent_email}
                            onChange={(e) => setData('parent_email', e.target.value)}
                            placeholder="email@contoh.com"
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Nama Anak (Jika Sudah Ada)</label>
                        <input
                            type="text"
                            value={data.student_name}
                            onChange={(e) => setData('student_name', e.target.value)}
                            placeholder="Opsional..."
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Catatan Awal / Kebutuhan</label>
                        <textarea
                            rows={2}
                            value={data.child_interests_notes}
                            onChange={(e) => setData('child_interests_notes', e.target.value)}
                            placeholder="Misal: Tertarik program homeschooling SD, minta dihubungi sore..."
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={processing}>
                        {processing ? 'Menyimpan...' : 'Simpan ke Daftar Orang Tua'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

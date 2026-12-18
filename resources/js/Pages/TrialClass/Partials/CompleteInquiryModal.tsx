import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { GradeLevel, TrialClassItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    inquiry: TrialClassItem | null;
    gradeLevels: GradeLevel[];
}

export default function CompleteInquiryModal({ show, onClose, inquiry, gradeLevels }: Props) {
    const { data, setData, patch, processing, errors, reset } = useForm({
        student_name: '',
        gender: 'L' as 'L' | 'P',
        birth_date: '',
        target_grade_level_id: '' as string | number,
        learning_type: 'reguler' as 'reguler' | 'homeschooling',
        parent_name: '',
        parent_phone: '',
        parent_address: '',
        parent_email: '',
        child_interests_notes: '',
    });

    useEffect(() => {
        if (inquiry) {
            setData({
                student_name: inquiry.student_name || '',
                gender: (inquiry.gender as 'L' | 'P') || 'L',
                birth_date: inquiry.birth_date || '',
                target_grade_level_id: inquiry.target_grade_level_id || gradeLevels[0]?.id || '',
                learning_type: (inquiry.learning_type as 'reguler' | 'homeschooling') || 'reguler',
                parent_name: inquiry.parent_name || '',
                parent_phone: inquiry.parent_phone || '',
                parent_address: inquiry.parent_address || '',
                parent_email: inquiry.parent_email || '',
                child_interests_notes: inquiry.child_interests_notes || '',
            });
        }
    }, [inquiry]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!inquiry) return;
        patch(route('trial-classes.inquiries.complete', inquiry.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="2xl">
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Lengkapi Data Calon Siswa ({inquiry?.registration_number})
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {inquiry?.created_at && (
                                <span className="mr-1.5 font-medium text-slate-600">
                                    Tgl Daftar: {new Date(inquiry.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })} &bull;
                                </span>
                            )}
                            Setelah menghubungi orang tua, lengkapi data anak di bawah ini agar otomatis masuk ke <strong>Funnel 1: Pendaftaran Baru</strong>.
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-lg">
                        &times;
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Anak *</label>
                        <input
                            type="text"
                            required
                            value={data.student_name}
                            onChange={(e) => setData('student_name', e.target.value)}
                            placeholder="Nama lengkap calon siswa..."
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                        {errors.student_name && <p className="text-rose-600 text-[11px] mt-1">{errors.student_name}</p>}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Jenis Kelamin *</label>
                        <select
                            value={data.gender}
                            onChange={(e) => setData('gender', e.target.value as 'L' | 'P')}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        >
                            <option value="L">Laki-laki (L)</option>
                            <option value="P">Perempuan (P)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Tanggal Lahir Anak</label>
                        <input
                            type="date"
                            value={data.birth_date}
                            onChange={(e) => setData('birth_date', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Jenjang Dituju</label>
                        <select
                            value={data.target_grade_level_id}
                            onChange={(e) => setData('target_grade_level_id', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        >
                            <option value="">-- Pilih Jenjang --</option>
                            {gradeLevels.map((g) => (
                                <option key={g.id} value={g.id}>
                                    {g.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Jalur Belajar *</label>
                        <select
                            value={data.learning_type}
                            onChange={(e) => setData('learning_type', e.target.value as 'reguler' | 'homeschooling')}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        >
                            <option value="reguler">Reguler</option>
                            <option value="homeschooling">Homeschooling</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Nama Orang Tua *</label>
                        <input
                            type="text"
                            required
                            value={data.parent_name}
                            onChange={(e) => setData('parent_name', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">No. Telepon / WA *</label>
                        <input
                            type="text"
                            required
                            value={data.parent_phone}
                            onChange={(e) => setData('parent_phone', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Orang Tua</label>
                        <input
                            type="email"
                            value={data.parent_email}
                            onChange={(e) => setData('parent_email', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Alamat</label>
                        <textarea
                            rows={2}
                            value={data.parent_address}
                            onChange={(e) => setData('parent_address', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Catatan Hasil Telepon / Minat Anak</label>
                        <textarea
                            rows={2}
                            value={data.child_interests_notes}
                            onChange={(e) => setData('child_interests_notes', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                    <SecondaryButton type="button" onClick={onClose}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={processing}>
                        {processing ? 'Memproses...' : 'Simpan & Lanjut ke Pendaftaran Baru →'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

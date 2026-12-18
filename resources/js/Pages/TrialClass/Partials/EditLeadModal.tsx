import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { GradeLevel, TrialClassItem } from '@/types';
import { useForm } from '@inertiajs/react';
import React, { useEffect } from 'react';

interface Props {
    show: boolean;
    onClose: () => void;
    trialClass: TrialClassItem | null;
    gradeLevels: GradeLevel[];
}

export default function EditLeadModal({ show, onClose, trialClass, gradeLevels }: Props) {
    const { data, setData, put, processing, errors } = useForm({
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
        source: '',
    });

    useEffect(() => {
        if (trialClass) {
            setData({
                student_name: trialClass.student_name || '',
                gender: (trialClass.gender as 'L' | 'P') || 'L',
                birth_date: trialClass.birth_date ? String(trialClass.birth_date).slice(0, 10) : '',
                target_grade_level_id: trialClass.target_grade_level_id || gradeLevels[0]?.id || '',
                learning_type: (trialClass.learning_type as 'reguler' | 'homeschooling') || 'reguler',
                parent_name: trialClass.parent_name || '',
                parent_phone: trialClass.parent_phone || '',
                parent_address: trialClass.parent_address || '',
                parent_email: trialClass.parent_email || '',
                child_interests_notes: trialClass.child_interests_notes || '',
                source: trialClass.source || '',
            });
        }
    }, [trialClass]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!trialClass) return;
        put(route('trial-classes.update', trialClass.id), {
            preserveScroll: true,
            onSuccess: () => {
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
                            Edit Data Pendaftaran ({trialClass?.registration_number})
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Perbarui informasi calon siswa atau kontak orang tua pada tahap Pendaftaran Baru.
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
                        <label className="block font-bold text-slate-700 mb-1">Tanggal Lahir</label>
                        <input
                            type="date"
                            value={data.birth_date}
                            onChange={(e) => setData('birth_date', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Jenjang Tujuan *</label>
                        <select
                            required
                            value={data.target_grade_level_id}
                            onChange={(e) => setData('target_grade_level_id', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        >
                            {gradeLevels.map((g) => (
                                <option key={g.id} value={g.id}>
                                    {g.name}
                                </option>
                            ))}
                        </select>
                        {errors.target_grade_level_id && <p className="text-rose-600 text-[11px] mt-1">{errors.target_grade_level_id}</p>}
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Program Belajar *</label>
                        <select
                            value={data.learning_type}
                            onChange={(e) => setData('learning_type', e.target.value as 'reguler' | 'homeschooling')}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        >
                            <option value="reguler">Reguler (Kelas)</option>
                            <option value="homeschooling">Homeschooling</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Sumber Informasi</label>
                        <input
                            type="text"
                            value={data.source}
                            onChange={(e) => setData('source', e.target.value)}
                            placeholder="Contoh: Instagram, Walk-in, Referensi"
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Nama Orang Tua / Wali *</label>
                        <input
                            type="text"
                            required
                            value={data.parent_name}
                            onChange={(e) => setData('parent_name', e.target.value)}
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
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                        {errors.parent_phone && <p className="text-rose-600 text-[11px] mt-1">{errors.parent_phone}</p>}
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

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Alamat Orang Tua</label>
                        <input
                            type="text"
                            value={data.parent_address}
                            onChange={(e) => setData('parent_address', e.target.value)}
                            className="w-full rounded-xl border-slate-300 text-xs"
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <label className="block font-bold text-slate-700 mb-1">Catatan Minat & Kondisi Anak</label>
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
                        {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}

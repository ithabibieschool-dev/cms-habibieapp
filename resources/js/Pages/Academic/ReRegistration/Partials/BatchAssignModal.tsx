import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import { useForm } from '@inertiajs/react';
import React, { FormEventHandler } from 'react';
import { ReRegistrationItem } from './DispensationModal';

interface ClassOption {
    id: number;
    name: string;
    capacity: number;
    enrolled_count: number;
    available_seats: number;
    home_room_teacher?: string | null;
    grade_level?: string | null;
}

interface Props {
    show: boolean;
    onClose: () => void;
    selectedItems: ReRegistrationItem[];
    classes: ClassOption[];
}

export default function BatchAssignModal({ show, onClose, selectedItems, classes }: Props) {
    if (selectedItems.length === 0) return null;

    const { data, setData, post, processing, errors, reset } = useForm<{
        re_registration_ids: number[];
        to_class_id: number | '';
        academic_status: 'naik_kelas' | 'tinggal_kelas' | 'lulus' | 'mutasi_keluar';
    }>({
        re_registration_ids: selectedItems.map((s) => s.id),
        to_class_id: classes[0]?.id || '',
        academic_status: 'naik_kelas',
    });

    // Update IDs if selectedItems changes
    React.useEffect(() => {
        setData('re_registration_ids', selectedItems.map((s) => s.id));
    }, [selectedItems]);

    const selectedClass = classes.find((c) => c.id === Number(data.to_class_id));

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('student-re-registrations.assign-class'), {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    const isClassRequired = !['lulus', 'mutasi_keluar'].includes(data.academic_status);

    return (
        <Modal show={show} onClose={onClose} maxWidth="xl">
            <form onSubmit={handleSubmit} className="p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                    <div>
                        <h2 className="text-base font-bold text-gray-900">
                            🏫 Penempatan Rombel Kelas & Kenaikan
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            Menempatkan {selectedItems.length} siswa yang telah lolos verifikasi ke rombel tahun ajaran baru.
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

                {/* Ringkasan Siswa yang Dipilih */}
                <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100">
                    <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        Siswa Terpilih ({selectedItems.length}):
                    </span>
                    <div className="mt-2 max-h-32 overflow-y-auto divide-y divide-gray-100 pr-1">
                        {selectedItems.map((item) => (
                            <div key={item.id} className="py-1.5 flex items-center justify-between text-xs">
                                <span className="font-medium text-gray-800">
                                    {item.student?.name} <span className="text-gray-400">({item.student?.nis})</span>
                                </span>
                                <span className="text-gray-500 text-[11px]">
                                    Kelas Asal: {item.from_class || 'Belum ada'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-4 space-y-4">
                    <div>
                        <InputLabel htmlFor="academic_status" value="Status Keputusan Akademik *" />
                        <select
                            id="academic_status"
                            value={data.academic_status}
                            onChange={(e) => setData('academic_status', e.target.value as any)}
                            className="mt-1 block w-full rounded-xl border-gray-200 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500 font-medium"
                            required
                        >
                            <option value="naik_kelas">🟢 Naik Kelas (Promoted to next grade)</option>
                            <option value="tinggal_kelas">🟡 Tinggal Kelas (Retained in same grade)</option>
                            <option value="lulus">🎓 Lulus (Graduated - Tanpa Kelas Baru)</option>
                            <option value="mutasi_keluar">🚪 Mutasi / Pindah Sekolah Keluar</option>
                        </select>
                        <InputError message={errors.academic_status} className="mt-1" />
                    </div>

                    {isClassRequired && (
                        <div>
                            <InputLabel htmlFor="to_class_id" value="Pilih Rombongan Belajar (Kelas Tujuan) *" />
                            <select
                                id="to_class_id"
                                value={data.to_class_id}
                                onChange={(e) => setData('to_class_id', Number(e.target.value))}
                                className="mt-1 block w-full rounded-xl border-gray-200 text-xs shadow-xs focus:border-indigo-500 focus:ring-indigo-500 font-medium"
                                required
                            >
                                <option value="">-- Pilih Kelas Tahun Ajaran Baru --</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name} {c.grade_level ? `(${c.grade_level})` : ''} — Wali: {c.home_room_teacher || 'Belum ditunjuk'} (Sisa Kursi: {c.available_seats}/{c.capacity})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.to_class_id} className="mt-1" />

                            {selectedClass && (
                                <div className="mt-2 p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs space-y-1">
                                    <div className="flex justify-between">
                                        <span className="text-indigo-900 font-medium">Wali Kelas / Mentor:</span>
                                        <span className="font-semibold text-indigo-950">{selectedClass.home_room_teacher || 'Belum ditetapkan'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-indigo-900 font-medium">Kapasitas Maksimal:</span>
                                        <span className="text-indigo-950">{selectedClass.capacity} siswa</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-indigo-900 font-medium">Terisi Saat Ini:</span>
                                        <span className="text-indigo-950">{selectedClass.enrolled_count} siswa</span>
                                    </div>
                                    <div className="flex justify-between pt-1 border-t border-indigo-100">
                                        <span className="text-indigo-900 font-bold">Sisa Kursi Tersedia:</span>
                                        <span className={`font-bold ${selectedClass.available_seats < selectedItems.length ? 'text-rose-600' : 'text-emerald-700'}`}>
                                            {selectedClass.available_seats} kursi (Membutuhkan {selectedItems.length} kursi)
                                        </span>
                                    </div>
                                    {selectedClass.available_seats < selectedItems.length && (
                                        <p className="text-[11px] text-rose-600 font-semibold pt-1">
                                            ⚠️ Peringatan: Sisa kursi tidak mencukupi untuk jumlah siswa yang dipilih!
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
                    <SecondaryButton onClick={onClose} disabled={processing}>
                        Batal
                    </SecondaryButton>
                    <PrimaryButton
                        disabled={processing || (isClassRequired && selectedClass && selectedClass.available_seats < selectedItems.length)}
                        className="bg-indigo-600 hover:bg-indigo-700"
                    >
                        {processing ? 'Menempatkan...' : `Konfirmasi Penempatan (${selectedItems.length} Siswa)`}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}


import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { formatCurrency } from '@/Utils/formatters';
import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ExamParticipantItem, ExamScheduleItem } from './ExamScheduleModal';

interface Props {
    show: boolean;
    schedule: ExamScheduleItem | null;
    canManage: boolean;
    onClose: () => void;
}

export default function ExamParticipantsModal({
    show,
    schedule,
    canManage,
    onClose,
}: Props) {
    const [dispensationTarget, setDispensationTarget] = useState<ExamParticipantItem | null>(null);
    const [dispReason, setDispReason] = useState('');
    const [dispDate, setDispDate] = useState('');
    const [processing, setProcessing] = useState(false);

    const [attendanceMap, setAttendanceMap] = useState<
        Record<number, { attendance_status: string; seat_number: string; notes: string }>
    >({});

    useEffect(() => {
        if (!schedule) return;
        const map: Record<number, { attendance_status: string; seat_number: string; notes: string }> = {};
        (schedule.participants || []).forEach((p) => {
            map[p.id] = {
                attendance_status: p.attendance_status || 'belum',
                seat_number: p.seat_number || '',
                notes: p.notes || '',
            };
        });
        setAttendanceMap(map);
        setDispensationTarget(null);
    }, [schedule]);

    if (!schedule) return null;

    const participants = schedule.participants || [];
    const eligibleCount = participants.filter((p) => p.is_eligible).length;
    const blockedCount = participants.length - eligibleCount;

    const handleSync = () => {
        setProcessing(true);
        router.post(
            route('exam-schedules.sync-participants', schedule.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            }
        );
    };

    const handleGrantDispensation = () => {
        if (!dispensationTarget || !dispReason.trim()) return;
        setProcessing(true);
        router.post(
            route('exam-schedules.participants.dispensation', dispensationTarget.id),
            {
                dispensation_reason: dispReason,
                dispensation_target_date: dispDate || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDispensationTarget(null);
                    setDispReason('');
                    setDispDate('');
                },
                onFinish: () => setProcessing(false),
            }
        );
    };

    const handleRevokeDispensation = (participantId: number) => {
        setProcessing(true);
        router.delete(route('exam-schedules.participants.revoke-dispensation', participantId), {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handleSaveAttendance = () => {
        if (participants.length === 0) return;
        setProcessing(true);
        const rows = participants.map((p) => ({
            id: p.id,
            attendance_status: attendanceMap[p.id]?.attendance_status || 'belum',
            seat_number: attendanceMap[p.id]?.seat_number || null,
            notes: attendanceMap[p.id]?.notes || null,
        }));
        router.post(
            route('exam-schedules.attendance', schedule.id),
            { participants: rows },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="4xl">
            <div className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Peserta, Kelayakan &amp; Kehadiran Ujian
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            <strong>{schedule.exam_type?.name}</strong> • {schedule.subject?.name} •{' '}
                            {schedule.target_type === 'class'
                                ? `Kelas ${schedule.school_class?.name}`
                                : `Siswa: ${schedule.student?.name}`}{' '}
                            • {schedule.exam_date} ({schedule.start_time.substring(0, 5)}-{schedule.end_time.substring(0, 5)})
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {canManage && (
                            <SecondaryButton
                                type="button"
                                disabled={processing}
                                onClick={handleSync}
                                className="text-xs"
                            >
                                ↻ Sinkron Ulang Tagihan
                            </SecondaryButton>
                        )}
                        <SecondaryButton type="button" onClick={onClose} className="text-xs">
                            Tutup
                        </SecondaryButton>
                    </div>
                </div>

                {/* Ringkasan Kelayakan */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-3 py-1 font-bold text-slate-700">
                        Total Peserta: {participants.length}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">
                        ✓ Boleh Ikut Ujian: {eligibleCount}
                    </span>
                    {blockedCount > 0 && (
                        <span className="rounded-full bg-rose-100 px-3 py-1 font-bold text-rose-800">
                            ⚠ Terkunci Tunggakan: {blockedCount}
                        </span>
                    )}
                    <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700">
                        Syarat Lunas SPP:{' '}
                        {schedule.requires_financial_clearance ? 'Aktif (Wajib Lunas / Dispensasi)' : 'Tidak Wajib'}
                    </span>
                </div>

                {/* Mini Form Pemberian Dispensasi */}
                {dispensationTarget && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3">
                        <div className="text-xs font-bold text-amber-900">
                            Beri Dispensasi Ujian untuk {dispensationTarget.student?.name} (Tunggakan:{' '}
                            {formatCurrency(dispensationTarget.unpaid_amount)})
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                                <TextInput
                                    type="text"
                                    value={dispReason}
                                    onChange={(e) => setDispReason(e.target.value)}
                                    placeholder="Alasan dispensasi (mis: Janji bayar orang tua tgl 15)..."
                                    className="w-full text-xs"
                                />
                            </div>
                            <div>
                                <TextInput
                                    type="date"
                                    value={dispDate}
                                    onChange={(e) => setDispDate(e.target.value)}
                                    className="w-full text-xs"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <SecondaryButton
                                type="button"
                                onClick={() => setDispensationTarget(null)}
                                className="text-xs"
                            >
                                Batal
                            </SecondaryButton>
                            <PrimaryButton
                                type="button"
                                disabled={processing || !dispReason.trim()}
                                onClick={handleGrantDispensation}
                                className="text-xs"
                            >
                                Simpan Dispensasi
                            </PrimaryButton>
                        </div>
                    </div>
                )}

                {/* Tabel Peserta */}
                <div className="max-h-[52vh] overflow-y-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                        <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                            <tr>
                                <th className="px-3 py-2.5">Kursi</th>
                                <th className="px-3 py-2.5">Siswa</th>
                                <th className="px-3 py-2.5">Status Tagihan</th>
                                <th className="px-3 py-2.5">Kelayakan</th>
                                <th className="px-3 py-2.5">Kehadiran Ujian</th>
                                {canManage && <th className="px-3 py-2.5 text-right">Dispensasi</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {participants.length === 0 ? (
                                <tr>
                                    <td colSpan={canManage ? 6 : 5} className="py-10 text-center text-slate-400">
                                        Belum ada peserta terdaftar pada jadwal ujian ini.
                                    </td>
                                </tr>
                            ) : (
                                participants.map((p) => {
                                    const att = attendanceMap[p.id] || {
                                        attendance_status: p.attendance_status || 'belum',
                                        seat_number: p.seat_number || '',
                                        notes: p.notes || '',
                                    };
                                    return (
                                        <tr key={p.id} className={!p.is_eligible ? 'bg-rose-50/40' : ''}>
                                            <td className="px-3 py-2.5 w-16">
                                                <input
                                                    type="text"
                                                    value={att.seat_number}
                                                    onChange={(e) =>
                                                        setAttendanceMap((prev) => ({
                                                            ...prev,
                                                            [p.id]: { ...att, seat_number: e.target.value },
                                                        }))
                                                    }
                                                    className="w-14 rounded-lg border-slate-200 text-center text-xs font-mono py-1"
                                                />
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <div className="font-bold text-slate-900">
                                                    {p.student?.name || `Siswa #${p.student_id}`}
                                                </div>
                                                <div className="text-[10px] font-mono text-slate-400">
                                                    NIS: {p.student?.nis || '-'}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2.5">
                                                {p.financial_status === 'lunas' && (
                                                    <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                                        ✓ Lunas
                                                    </span>
                                                )}
                                                {p.financial_status === 'belum_lunas' && (
                                                    <div>
                                                        <span className="inline-flex rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                                                            ⚠ Tunggakan {formatCurrency(p.unpaid_amount)}
                                                        </span>
                                                    </div>
                                                )}
                                                {p.financial_status === 'dispensasi' && (
                                                    <div>
                                                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                                            ✓ Dispensasi
                                                        </span>
                                                        {p.dispensation_reason && (
                                                            <p className="text-[10px] text-amber-700 mt-0.5">
                                                                {p.dispensation_reason}
                                                                {p.dispensation_target_date
                                                                    ? ` (s.d ${p.dispensation_target_date})`
                                                                    : ''}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-3 py-2.5">
                                                {p.is_eligible ? (
                                                    <span className="font-bold text-emerald-700">Boleh Ikut</span>
                                                ) : (
                                                    <span className="font-bold text-rose-700">Terkunci</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2.5">
                                                <select
                                                    value={att.attendance_status}
                                                    onChange={(e) =>
                                                        setAttendanceMap((prev) => ({
                                                            ...prev,
                                                            [p.id]: { ...att, attendance_status: e.target.value },
                                                        }))
                                                    }
                                                    className="rounded-lg border-slate-200 text-xs py-1"
                                                >
                                                    <option value="belum">Belum</option>
                                                    <option value="hadir">Hadir</option>
                                                    <option value="izin">Izin</option>
                                                    <option value="sakit">Sakit</option>
                                                    <option value="alpa">Alpa</option>
                                                </select>
                                            </td>
                                            {canManage && (
                                                <td className="px-3 py-2.5 text-right">
                                                    {p.financial_status === 'belum_lunas' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setDispensationTarget(p);
                                                                setDispReason('');
                                                                setDispDate('');
                                                            }}
                                                            className="rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800 hover:bg-amber-100"
                                                        >
                                                            + Beri Dispensasi
                                                        </button>
                                                    )}
                                                    {p.financial_status === 'dispensasi' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRevokeDispensation(p.id)}
                                                            className="text-[11px] font-semibold text-rose-600 hover:underline"
                                                        >
                                                            Cabut
                                                        </button>
                                                    )}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {participants.length > 0 && (
                    <div className="flex justify-end border-t border-slate-100 pt-3">
                        <PrimaryButton
                            type="button"
                            disabled={processing}
                            onClick={handleSaveAttendance}
                            className="text-xs"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Kehadiran & Nomor Kursi'}
                        </PrimaryButton>
                    </div>
                )}
            </div>
        </Modal>
    );
}

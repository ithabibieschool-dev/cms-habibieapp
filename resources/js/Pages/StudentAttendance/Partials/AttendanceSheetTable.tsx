import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { AttendanceStatus, ClassAttendanceSheet } from '@/types';
import React, { useState } from 'react';

export interface StudentAttendanceRow {
    [key: string]: string | number | null | undefined;
    student_id: number;
    status: AttendanceStatus | null;
    check_in: string;
    notes: string;
}

interface Props {
    sheetData: ClassAttendanceSheet | null;
    attendanceType: 'harian' | 'mapel';
    rows: Record<number, StudentAttendanceRow>;
    submitting: boolean;
    date: string;
    onUpdateRowStatus: (studentId: number, status: AttendanceStatus) => void;
    onUpdateRowCheckIn: (studentId: number, checkIn: string) => void;
    onUpdateRowNotes: (studentId: number, notes: string) => void;
    onSetAllHadirLocally: () => void;
    onQuickMarkAllPresent: () => void;
    onSubmitSheet: (e: React.FormEvent) => void;
}

export default function AttendanceSheetTable({
    sheetData,
    attendanceType,
    rows,
    submitting,
    date,
    onUpdateRowStatus,
    onUpdateRowCheckIn,
    onUpdateRowNotes,
    onSetAllHadirLocally,
    onQuickMarkAllPresent,
    onSubmitSheet,
}: Props) {
    const [searchStudent, setSearchStudent] = useState('');
    const [editingTimeId, setEditingTimeId] = useState<number | null>(null);

    if (!sheetData || sheetData.students.length === 0) {
        return (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-xs">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                    <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                </div>
                <h4 className="mt-4 text-base font-bold text-gray-900">
                    Belum ada siswa aktif yang terdaftar di kelas ini
                </h4>
                <p className="mt-1 text-xs text-gray-500 max-w-sm mx-auto">
                    Pastikan siswa telah dialokasikan ke rombel kelas ini melalui Buku Induk Siswa.
                </p>
            </div>
        );
    }

    const filteredStudents = sheetData.students.filter((student) => {
        const query = searchStudent.toLowerCase().trim();
        if (!query) return true;
        const nameMatch = student.name.toLowerCase().includes(query);
        const nisnMatch = student.nisn ? student.nisn.toLowerCase().includes(query) : false;
        const nisMatch = student.nis ? student.nis.toLowerCase().includes(query) : false;
        return nameMatch || nisnMatch || nisMatch;
    });

    const statusOptions: Array<{
        key: AttendanceStatus;
        label: string;
        short: string;
        activeClasses: string;
        inactiveClasses: string;
    }> = [
        {
            key: 'hadir',
            label: 'Hadir',
            short: 'Hadir',
            activeClasses: 'bg-emerald-600 text-white shadow-xs font-bold',
            inactiveClasses: 'text-gray-600 hover:text-emerald-700 hover:bg-emerald-50',
        },
        {
            key: 'terlambat',
            label: 'Terlambat',
            short: 'Terlambat',
            activeClasses: 'bg-amber-500 text-white shadow-xs font-bold',
            inactiveClasses: 'text-gray-600 hover:text-amber-700 hover:bg-amber-50',
        },
        {
            key: 'izin',
            label: 'Izin',
            short: 'Izin',
            activeClasses: 'bg-sky-600 text-white shadow-xs font-bold',
            inactiveClasses: 'text-gray-600 hover:text-sky-700 hover:bg-sky-50',
        },
        {
            key: 'sakit',
            label: 'Sakit',
            short: 'Sakit',
            activeClasses: 'bg-purple-600 text-white shadow-xs font-bold',
            inactiveClasses: 'text-gray-600 hover:text-purple-700 hover:bg-purple-50',
        },
        {
            key: 'alpa',
            label: 'Alpa',
            short: 'Alpa',
            activeClasses: 'bg-rose-600 text-white shadow-xs font-bold',
            inactiveClasses: 'text-gray-600 hover:text-rose-700 hover:bg-rose-50',
        },
    ];

    const quickReasonTags: Record<AttendanceStatus, string[]> = {
        hadir: [],
        terlambat: ['Macet di jalan', 'Kendaraan mogok', 'Kesiangan', 'Hujan deras'],
        izin: ['Acara keluarga', 'Urusan paspor/visa', 'Lomba/kompetisi', 'Izin resmi wali'],
        sakit: ['Demam tinggi / flu', 'Surat dokter terlampir', 'Sakit perut / pusing', 'Rawat inap'],
        alpa: ['Tanpa keterangan', 'Tidak masuk tanpa kabar', 'Dihubungi tidak merespons'],
    };

    return (
        <form onSubmit={onSubmitSheet} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
            {/* Table Header Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-gray-50/90 px-4 py-3.5 border-b border-gray-200">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold text-gray-900">
                        Daftar Presensi ({sheetData.students.length} Siswa)
                    </span>
                    {attendanceType === 'mapel' && sheetData.subject && (
                        <span className="rounded-md bg-brand-light px-2 py-0.5 text-[11px] font-bold text-brand-primary border border-brand-sky">
                            Mapel: {sheetData.subject.name}
                        </span>
                    )}

                    {/* Quick Student Search */}
                    <div className="relative w-48 sm:w-56">
                        <TextInput
                            type="text"
                            placeholder="Cari nama atau NISN..."
                            value={searchStudent}
                            onChange={(e) => setSearchStudent(e.target.value)}
                            className="w-full text-xs py-1 pl-7 pr-2"
                        />
                        <svg
                            className="absolute left-2 top-2 h-3.5 w-3.5 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                        </svg>
                    </div>
                </div>

                {/* Batch Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onSetAllHadirLocally}
                        className="rounded-lg border border-emerald-300 bg-emerald-50/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-2xs hover:bg-emerald-100 transition"
                        title="Setel semua siswa di halaman ini menjadi Hadir (07:00)"
                    >
                        ✓ Set Semua Hadir
                    </button>
                    <button
                        type="button"
                        onClick={onQuickMarkAllPresent}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs hover:bg-gray-50 transition"
                        title="Tandai otomatis siswa yang belum ada presensi di server"
                    >
                        ⚡ Auto Hadir (Belum Absen)
                    </button>
                    <PrimaryButton disabled={submitting} className="text-xs py-1.5 px-4 shadow-xs">
                        {submitting ? 'Menyimpan...' : '💾 Simpan Presensi'}
                    </PrimaryButton>
                </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="border-b border-gray-200 bg-gray-50/60 text-gray-600 font-semibold uppercase tracking-wider text-[11px]">
                        <tr>
                            <th className="py-3 pl-4 pr-2 w-12 text-center">No</th>
                            <th className="py-3 px-3 min-w-[200px]">Nama Siswa</th>
                            <th className="py-3 px-3 text-center min-w-[300px]">Status Kehadiran</th>
                            <th className="py-3 pr-4 pl-3 min-w-[240px]">Keterangan & Waktu Masuk</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredStudents.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-8 text-center text-gray-400">
                                    Tidak ada siswa yang cocok dengan kata kunci &ldquo;{searchStudent}&rdquo;.
                                </td>
                            </tr>
                        ) : (
                            filteredStudents.map((student, idx) => {
                                const currentRow = rows[student.id] || {
                                    student_id: student.id,
                                    status: null,
                                    check_in: attendanceType === 'harian' ? '07:00' : '',
                                    notes: '',
                                };

                                const isUnmarked = !currentRow.status;
                                const isHadir = currentRow.status === 'hadir';
                                const isTerlambat = currentRow.status === 'terlambat';
                                const needsReason = !isUnmarked && !isHadir;

                                return (
                                    <tr
                                        key={student.id}
                                        className={`transition hover:bg-gray-50/80 ${
                                            needsReason
                                                ? currentRow.status === 'terlambat'
                                                    ? 'bg-amber-50/20'
                                                    : currentRow.status === 'izin'
                                                    ? 'bg-sky-50/20'
                                                    : currentRow.status === 'sakit'
                                                    ? 'bg-purple-50/20'
                                                    : 'bg-rose-50/20'
                                                : ''
                                        }`}
                                    >
                                        {/* No */}
                                        <td className="py-3 pl-4 pr-2 text-center font-mono text-gray-400">
                                            {idx + 1}
                                        </td>

                                        {/* Siswa Profile Info */}
                                        <td className="py-3 px-3">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                                                        student.gender === 'L'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : 'bg-rose-100 text-rose-700'
                                                    }`}
                                                >
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-1.5">
                                                        <h4 className="font-semibold text-gray-900">
                                                            {student.name}
                                                        </h4>
                                                        {student.learning_type === 'homeschooling' && (
                                                            <span className="rounded bg-purple-100 px-1.5 py-0.2 text-[9px] font-bold text-purple-700">
                                                                HS
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-[10px] text-gray-400 font-mono">
                                                        NISN: {student.nisn || student.nis || '-'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Status Segmented Buttons */}
                                        <td className="py-3 px-3 text-center">
                                            <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 shadow-2xs">
                                                {statusOptions.map((st) => {
                                                    const isSelected = currentRow.status === st.key;
                                                    return (
                                                        <button
                                                            key={st.key}
                                                            type="button"
                                                            onClick={() =>
                                                                onUpdateRowStatus(
                                                                    student.id,
                                                                    st.key
                                                                )
                                                            }
                                                            className={`rounded-lg px-3 py-1.5 text-xs transition ${
                                                                isSelected
                                                                    ? st.activeClasses
                                                                    : st.inactiveClasses
                                                            }`}
                                                        >
                                                            {st.short}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </td>

                                        {/* Smart Details: Time & Notes */}
                                        <td className="py-3 pr-4 pl-3">
                                            {isUnmarked ? (
                                                <span className="text-[11px] italic text-gray-400">
                                                    Belum diabsen
                                                </span>
                                            ) : isHadir ? (
                                                <div className="flex items-center gap-2">
                                                    {attendanceType === 'harian' ? (
                                                        editingTimeId === student.id ? (
                                                            <div className="flex items-center gap-1.5">
                                                                <input
                                                                    type="time"
                                                                    value={currentRow.check_in || '07:00'}
                                                                    onChange={(e) =>
                                                                        onUpdateRowCheckIn(student.id, e.target.value)
                                                                    }
                                                                    className="w-24 rounded-lg border-gray-300 text-xs py-1 px-2 font-mono focus:border-brand-primary focus:ring-brand-light"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingTimeId(null)}
                                                                    className="text-[10px] text-brand-primary font-bold hover:underline"
                                                                >
                                                                    Selesai
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingTimeId(student.id)}
                                                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition"
                                                                title="Klik untuk mengubah jam masuk jika perlu"
                                                            >
                                                                <span>⏰ Masuk: {currentRow.check_in || '07:00'}</span>
                                                                <svg className="h-3 w-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                                </svg>
                                                            </button>
                                                        )
                                                    ) : (
                                                        <span className="text-[11px] text-emerald-700 font-medium">
                                                            ✓ Hadir Tepat Waktu
                                                        </span>
                                                    )}
                                                    {currentRow.notes && (
                                                        <span className="text-[11px] text-gray-500 italic truncate max-w-xs" title={currentRow.notes}>
                                                            &ldquo;{currentRow.notes}&rdquo;
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center gap-2">
                                                        {isTerlambat && (
                                                            <div className="shrink-0">
                                                                <input
                                                                    type="time"
                                                                    value={currentRow.check_in || '07:30'}
                                                                    onChange={(e) =>
                                                                        onUpdateRowCheckIn(student.id, e.target.value)
                                                                    }
                                                                    className="w-24 rounded-lg border-amber-300 text-xs py-1 px-2 font-mono bg-amber-50/50 text-amber-900 focus:border-amber-500 focus:ring-amber-200"
                                                                    title="Jam masuk siswa terlambat"
                                                                />
                                                            </div>
                                                        )}
                                                        <input
                                                            type="text"
                                                            placeholder={
                                                                isTerlambat
                                                                    ? 'Alasan keterlambatan...'
                                                                    : `Alasan ${currentRow.status} / keterangan...`
                                                            }
                                                            value={currentRow.notes}
                                                            onChange={(e) =>
                                                                onUpdateRowNotes(student.id, e.target.value)
                                                            }
                                                            className={`w-full rounded-lg text-xs py-1 px-2.5 transition ${
                                                                isTerlambat
                                                                    ? 'border-amber-300 focus:border-amber-500'
                                                                    : currentRow.status === 'sakit'
                                                                    ? 'border-purple-300 focus:border-purple-500'
                                                                    : currentRow.status === 'izin'
                                                                    ? 'border-sky-300 focus:border-sky-500'
                                                                    : 'border-rose-300 focus:border-rose-500'
                                                            }`}
                                                        />
                                                    </div>

                                                    {/* Contextual quick tags */}
                                                    {needsReason && currentRow.status && quickReasonTags[currentRow.status]?.length > 0 && !currentRow.notes && (
                                                        <div className="flex flex-wrap items-center gap-1">
                                                            <span className="text-[10px] text-gray-400">Pilih cepat:</span>
                                                            {quickReasonTags[currentRow.status].map((tag) => (
                                                                <button
                                                                    key={tag}
                                                                    type="button"
                                                                    onClick={() => onUpdateRowNotes(student.id, tag)}
                                                                    className="rounded bg-gray-100 hover:bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-600 transition"
                                                                >
                                                                    + {tag}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* Bottom Submit Footer Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-gray-200 bg-gray-50/90 px-4 py-3 sm:px-6">
                <span className="text-xs text-gray-500">
                    Pastikan seluruh status presensi telah sesuai sebelum menyimpan ke pangkalan data.
                </span>
                <PrimaryButton disabled={submitting} className="text-xs py-2 px-5 shadow-xs">
                    {submitting ? 'Menyimpan...' : '💾 Simpan Presensi Kelas Sekarang'}
                </PrimaryButton>
            </div>
        </form>
    );
}

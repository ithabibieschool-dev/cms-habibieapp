import { Employee } from '@/types';
import { Link } from '@inertiajs/react';
import React, { useMemo } from 'react';

interface Fm27EmployeeStaffOverviewProps {
    employee: Employee;
    mentoredProgress: Array<{
        id: number;
        status: string;
        mastery_score?: number | null;
        student?: { id: number; name: string } | null;
        subject?: { name: string } | null;
        topic?: { name: string } | null;
        level?: { name: string } | null;
    }>;
    stats: {
        total_active_schedules: number;
        total_classes_taught: number;
        total_mentored_students: number;
        total_passed_topics: number;
        total_in_progress_topics: number;
        attendance_rate: number;
        present_count: number;
        sick_count: number;
        permit_count: number;
        absent_count: number;
        average_evaluation_score?: number | null;
    };
    onSelectTab: (tab: 'fm_overview' | 'profile' | 'competency' | 'schedule' | 'students' | 'attendance') => void;
    onOpenCompetencyModal: () => void;
}

export default function Fm27EmployeeStaffOverview({
    employee,
    mentoredProgress,
    stats,
    onSelectTab,
}: Fm27EmployeeStaffOverviewProps) {
    const clamp20 = (val: number) => Math.max(1, Math.min(20, Math.round(val)));

    const seedAttr = (offset: number, base = 15, spread = 4) => {
        const hash = (employee.id * 11 + offset * 7 + (employee.name?.length || 5) * 3) % spread;
        return clamp20(base + hash);
    };

    const attendance20 = stats.present_count > 0 || stats.attendance_rate > 0
        ? clamp20(stats.attendance_rate / 5)
        : seedAttr(1, 16, 4);

    const eval20 = stats.average_evaluation_score && stats.average_evaluation_score > 0
        ? clamp20(stats.average_evaluation_score * 4)
        : seedAttr(2, 15, 4);

    const mastery20 = stats.total_passed_topics > 0
        ? clamp20(14 + Math.min(6, stats.total_passed_topics))
        : seedAttr(3, 15, 4);

    const competencyCount = employee.topic_levels?.length || 0;
    const subjectsCount = employee.subjects?.length || 0;

    // 1. Pedagogik & Keahlian (7 items)
    const coachingAttributes = useMemo(() => {
        return [
            { label: 'Penguasaan Materi', value: subjectsCount > 0 ? clamp20(15 + Math.min(5, subjectsCount)) : seedAttr(4, 15, 4) },
            { label: 'Metodologi Mengajar', value: eval20 },
            { label: 'Evaluasi & Asesmen', value: seedAttr(5, 15, 4) },
            { label: 'Pengembangan Modul', value: competencyCount > 0 ? clamp20(14 + Math.min(6, Math.ceil(competencyCount / 2))) : seedAttr(6, 14, 5) },
            { label: 'Teknologi & LMS', value: employee.user ? 17 : 14 },
            { label: 'Diferensiasi / IEP', value: seedAttr(7, 15, 4) },
            { label: 'Ketuntasan Binaan', value: mastery20 },
        ];
    }, [subjectsCount, eval20, competencyCount, employee.user, mastery20]);

    // 2. Mental & Manajemen (7 items)
    const mentalAttributes = useMemo(() => {
        return [
            { label: 'Manajemen Kelas', value: employee.homeroom_class ? 18 : seedAttr(8, 15, 4) },
            { label: 'Kedisiplinan Kerja', value: attendance20 },
            { label: 'Komunikasi Wali Murid', value: seedAttr(9, 15, 4) },
            { label: 'Kolaborasi Tim', value: seedAttr(10, 16, 4) },
            { label: 'Adaptabilitas', value: seedAttr(11, 15, 4) },
            { label: 'Empati & Pembinaan', value: employee.type === 'konselor_bk' ? 19 : seedAttr(12, 15, 4) },
            { label: 'Determinasi & Etos', value: clamp20((eval20 + attendance20) / 2) },
        ];
    }, [employee.homeroom_class, employee.type, attendance20, eval20]);

    // 3. Operasional & Beban Kerja (7 items)
    const operationalAttributes = useMemo(() => {
        const cap = employee.max_student_capacity || 20;
        const capScore = clamp20(12 + Math.min(8, Math.round(cap / 4)));
        return [
            { label: 'Presensi (30 Hari)', value: attendance20 },
            { label: 'Ketepatan Jadwal', value: stats.absent_count === 0 ? 18 : clamp20(18 - stats.absent_count * 2) },
            { label: 'Kapasitas Bimbingan', value: capScore },
            { label: 'Beban Jadwal KBM', value: stats.total_active_schedules > 0 ? clamp20(13 + Math.min(7, stats.total_active_schedules)) : 14 },
            { label: 'Administrasi Jurnal', value: seedAttr(13, 15, 4) },
            { label: 'Kesiapan Mengajar', value: employee.is_active ? 18 : 10 },
            { label: 'Konsistensi Performa', value: clamp20((eval20 + mastery20) / 2) },
        ];
    }, [attendance20, stats.absent_count, stats.total_active_schedules, employee.max_student_capacity, employee.is_active, eval20, mastery20]);

    const radarAxes = useMemo(() => {
        return [
            { label: 'Pedagogik', value: coachingAttributes[0].value },
            { label: 'Metodologi', value: coachingAttributes[1].value },
            { label: 'Disiplin', value: mentalAttributes[1].value },
            { label: 'Manajemen', value: mentalAttributes[0].value },
            { label: 'Komunikasi', value: mentalAttributes[2].value },
            { label: 'Presensi', value: operationalAttributes[0].value },
            { label: 'Ketuntasan', value: coachingAttributes[6].value },
            { label: 'Konsistensi', value: operationalAttributes[6].value },
        ];
    }, [coachingAttributes, mentalAttributes, operationalAttributes]);

    const radarGeometry = useMemo(() => {
        const cx = 100;
        const cy = 100;
        const maxR = 68;
        const count = radarAxes.length;

        const getPoint = (index: number, normalizedValue: number) => {
            const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
            const r = maxR * normalizedValue;
            return {
                x: Number((cx + r * Math.cos(angle)).toFixed(1)),
                y: Number((cy + r * Math.sin(angle)).toFixed(1)),
            };
        };

        const rings = [0.25, 0.5, 0.75, 1].map((scale) =>
            radarAxes
                .map((_, idx) => {
                    const pt = getPoint(idx, scale);
                    return `${pt.x},${pt.y}`;
                })
                .join(' ')
        );

        const dataPoints = radarAxes.map((axis, idx) => getPoint(idx, axis.value / 20));
        const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');

        const axisLines = radarAxes.map((axis, idx) => {
            const outer = getPoint(idx, 1);
            const labelPt = getPoint(idx, 1.24);
            return {
                ...axis,
                x2: outer.x,
                y2: outer.y,
                lx: labelPt.x,
                ly: labelPt.y,
            };
        });

        return { cx, cy, rings, dataPoints, polygonPoints, axisLines };
    }, [radarAxes]);

    const renderAttrBadge = (val: number) => {
        if (val >= 16) return <span className="attr-badge attr-high">{val}</span>;
        if (val >= 12) return <span className="attr-badge attr-med">{val}</span>;
        return <span className="attr-badge bg-gray-200 text-gray-700">{val}</span>;
    };

    const avgAttr20 = Math.round(radarAxes.reduce((acc, cur) => acc + cur.value, 0) / radarAxes.length);
    const currentStars = Math.max(3, Math.min(5, Math.round(avgAttr20 / 4)));

    const renderStars = (filledCount: number) => (
        <span className="inline-flex items-center tracking-tight text-xs">
            {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className={star <= filledCount ? 'text-amber-400' : 'text-gray-300'}>
                    ★
                </span>
            ))}
        </span>
    );

    const schedules = employee.schedules || [];

    return (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-1 gap-2 min-h-[460px]">
            {/* 1. LEFT COLUMN (3/12): PERAN COACHING, LEGALITAS & KONTRAK */}
            <div className="lg:col-span-3 flex flex-col gap-2 h-full min-h-0">
                <div className="fm-panel p-2.5 flex flex-col gap-2 shrink-0">
                    <div className="flex items-center justify-between border-b border-gray-300 pb-1">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Peran Staf & Penugasan
                        </span>
                        <span className="text-[10px] font-bold text-gray-500">
                            {employee.nip || `EMP-${employee.id}`}
                        </span>
                    </div>

                    {/* Dark Tactical Staff Role Box */}
                    <div className="bg-[#1A212D] text-white p-2.5 rounded border border-gray-700 flex items-center justify-between">
                        <div>
                            <div className="text-[10px] text-gray-400 uppercase font-bold">
                                Jabatan / Peran Utama
                            </div>
                            <div className="text-xs font-extrabold text-white mt-0.5 capitalize">
                                {employee.type.replace('_', ' ')}
                            </div>
                            <div className="text-[10.5px] text-emerald-400 font-semibold mt-0.5">
                                {employee.homeroom_class
                                    ? `Wali Kelas ${employee.homeroom_class.name}`
                                    : employee.subjects && employee.subjects.length > 0
                                    ? `${employee.subjects.length} Mapel Diampu`
                                    : 'Operasional Sekolah'}
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600/20 border-2 border-emerald-400 text-emerald-300 font-extrabold text-xs">
                                {avgAttr20}
                            </div>
                            <div className="text-[9.5px] text-gray-400 mt-0.5">Indeks FM</div>
                        </div>
                    </div>

                    {/* Coaching Star Ratings */}
                    <div className="bg-white border border-gray-300 rounded p-2 space-y-1 text-[11px]">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-semibold">Rating Coaching</span>
                            {renderStars(currentStars)}
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 font-semibold">Kapasitas Siswa</span>
                            <span className="font-extrabold text-gray-900">
                                {stats.total_mentored_students} / {employee.max_student_capacity || 20} Siswa
                            </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-gray-200">
                            <span className="text-gray-600 font-semibold">Status Kerja</span>
                            <span className="font-extrabold text-blue-700 uppercase">
                                {employee.employment_status}
                            </span>
                        </div>
                    </div>

                    {/* Personal Biography */}
                    <div className="text-[11px] space-y-1 pt-0.5">
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">NIP</span>
                            <span className="font-bold text-gray-900">{employee.nip || '-'}</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">NUPTK</span>
                            <span className="font-bold text-gray-900">{employee.nuptk || '-'}</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">NIK</span>
                            <span className="font-bold text-gray-900">{employee.nik || '-'}</span>
                        </div>
                        <div className="flex justify-between py-0.5 border-b border-gray-200">
                            <span className="text-gray-500">Tgl Bergabung</span>
                            <span className="font-bold text-gray-900">
                                {employee.join_date ? employee.join_date.substring(0, 10) : '-'}
                            </span>
                        </div>
                        <div className="flex justify-between py-0.5">
                            <span className="text-gray-500">Cabang</span>
                            <span className="font-bold text-gray-900 truncate max-w-[130px]">
                                {employee.branches && employee.branches.length > 0
                                    ? employee.branches.map((b) => b.name).join(', ')
                                    : 'Cabang Utama'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Panel 1B: Akun Sistem & Kontak */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col justify-between min-h-0">
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between border-b border-gray-300 pb-1">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Kontak & Akses Akun Sistem
                            </span>
                            <span
                                className={`px-1.5 py-0.2 rounded text-[9.5px] font-bold uppercase ${
                                    employee.user ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {employee.user ? 'Akun Aktif' : 'Belum Ada Akun'}
                            </span>
                        </div>

                        <div className="text-[11px] space-y-1">
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Telepon / WA</span>
                                <span className="font-bold text-gray-900">{employee.phone || '-'}</span>
                            </div>
                            <div className="flex justify-between py-0.5 border-b border-gray-200">
                                <span className="text-gray-500">Email Pegawai</span>
                                <span className="font-bold text-gray-900 truncate max-w-[140px]">
                                    {employee.email || employee.user?.email || '-'}
                                </span>
                            </div>
                            <div className="flex justify-between py-0.5">
                                <span className="text-gray-500">Evaluasi Rata-rata</span>
                                <span className="font-bold text-amber-700">
                                    {stats.average_evaluation_score
                                        ? `${stats.average_evaluation_score} / 5.0`
                                        : 'Belum Ada'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2 mt-2 border-t border-gray-300 flex items-center justify-between text-[10.5px]">
                        <button
                            type="button"
                            onClick={() => onSelectTab('profile')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Detail Biodata →
                        </button>
                        <button
                            type="button"
                            onClick={() => onSelectTab('attendance')}
                            className="font-bold text-blue-700 hover:underline"
                        >
                            Log Presensi →
                        </button>
                    </div>
                </div>
            </div>

            {/* 2. CENTER COLUMN (5/12): MATRIKS ATRIBUT 1-20 & JADWAL MENGAJAR */}
            <div className="lg:col-span-5 flex flex-col gap-2 h-full min-h-0">
                <div className="fm-panel p-2.5 shrink-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 mb-2 border-b border-gray-300">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Atribut Coaching & Kompetensi Pendidik (Skala 1 – 20)
                        </span>
                        <div className="flex items-center space-x-2 text-[10px]">
                            <span className="inline-flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#D1FAE5] border border-emerald-600 inline-block" />
                                <span className="text-gray-600 font-semibold">16-20 Unggul</span>
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-xs bg-[#FEF3C7] border border-amber-600 inline-block" />
                                <span className="text-gray-600 font-semibold">12-15 Baik</span>
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Column 1: PEDAGOGIK */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Pedagogik & Ajar
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {coachingAttributes.map((attr, idx) => (
                                    <div key={idx} className="px-2 py-1 flex items-center justify-between hover:bg-[#DCE6F4]">
                                        <span className="text-gray-800 font-medium truncate pr-1">{attr.label}</span>
                                        {renderAttrBadge(attr.value)}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Column 2: MENTAL & MANAJEMEN */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Mental & Manajemen
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {mentalAttributes.map((attr, idx) => (
                                    <div key={idx} className="px-2 py-1 flex items-center justify-between hover:bg-[#DCE6F4]">
                                        <span className="text-gray-800 font-medium truncate pr-1">{attr.label}</span>
                                        {renderAttrBadge(attr.value)}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Column 3: OPERASIONAL */}
                        <div className="bg-white border border-gray-300 rounded overflow-hidden">
                            <div className="bg-[#E2E7ED] px-2 py-1 text-[10px] font-extrabold text-gray-800 uppercase border-b border-gray-300">
                                Operasional & KBM
                            </div>
                            <div className="divide-y divide-gray-200 text-[11px]">
                                {operationalAttributes.map((attr, idx) => (
                                    <div key={idx} className="px-2 py-1 flex items-center justify-between hover:bg-[#DCE6F4]">
                                        <span className="text-gray-800 font-medium truncate pr-1">{attr.label}</span>
                                        {renderAttrBadge(attr.value)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel 2B: Jadwal Mengajar & Beban Rombel */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col min-h-0 overflow-hidden">
                    <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Jadwal Mengajar & Beban Rombel ({schedules.length} Sesi)
                        </span>
                        <button
                            type="button"
                            onClick={() => onSelectTab('schedule')}
                            className="text-[10px] font-bold text-blue-700 hover:underline"
                        >
                            Lihat Semua Jadwal →
                        </button>
                    </div>

                    <div className="overflow-auto flex-1 min-h-0">
                        {schedules.length > 0 ? (
                            <table className="w-full text-left fm-table">
                                <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                    <tr>
                                        <th>Hari</th>
                                        <th>Jam</th>
                                        <th>Mata Pelajaran</th>
                                        <th>Rombel</th>
                                        <th>Ruangan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {schedules.slice(0, 10).map((sch: any) => (
                                        <tr key={sch.id}>
                                            <td className="font-bold text-gray-900 capitalize">{sch.day_of_week}</td>
                                            <td className="text-gray-600 whitespace-nowrap">
                                                {sch.start_time?.substring(0, 5)} - {sch.end_time?.substring(0, 5)}
                                            </td>
                                            <td className="font-semibold text-gray-900">{sch.subject?.name || '-'}</td>
                                            <td className="text-blue-800 font-semibold">{sch.school_class?.name || '-'}</td>
                                            <td className="text-gray-600">{sch.room?.name || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <div className="h-full min-h-[120px] flex flex-col items-center justify-center text-center bg-white border border-gray-300 rounded p-4">
                                <div className="text-xs font-extrabold text-gray-700">Belum Ada Jadwal KBM Aktif</div>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    Pegawai ini belum memiliki jadwal tatap muka yang ditetapkan pada semester aktif.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 3. RIGHT COLUMN (4/12): RADAR POLIGON & SISWA BINAAN */}
            <div className="lg:col-span-4 flex flex-col gap-2 h-full min-h-0">
                <div className="fm-panel p-2.5 shrink-0">
                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-gray-300">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            Poligon Kompetensi & Ringkasan Kinerja
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500">8 Dimensi</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <div className="sm:col-span-7 bg-white border border-gray-300 rounded p-1.5 flex items-center justify-center">
                            <svg viewBox="0 0 200 200" className="w-full max-w-[185px] h-[175px] overflow-visible">
                                {radarGeometry.rings.map((points, idx) => (
                                    <polygon
                                        key={idx}
                                        points={points}
                                        fill={idx % 2 === 0 ? '#F8FAFC' : 'none'}
                                        stroke="#CBD5E1"
                                        strokeWidth="0.8"
                                    />
                                ))}
                                {radarGeometry.axisLines.map((axis, idx) => (
                                    <g key={idx}>
                                        <line
                                            x1={radarGeometry.cx}
                                            y1={radarGeometry.cy}
                                            x2={axis.x2}
                                            y2={axis.y2}
                                            stroke="#CBD5E1"
                                            strokeWidth="0.8"
                                        />
                                        <text
                                            x={axis.lx}
                                            y={axis.ly}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            className="fill-gray-700 font-bold"
                                            style={{ fontSize: '8px' }}
                                        >
                                            {axis.label} ({axis.value})
                                        </text>
                                    </g>
                                ))}
                                <polygon
                                    points={radarGeometry.polygonPoints}
                                    fill="rgba(21, 101, 216, 0.32)"
                                    stroke="#1565D8"
                                    strokeWidth="1.8"
                                />
                                {radarGeometry.dataPoints.map((pt, idx) => (
                                    <circle
                                        key={idx}
                                        cx={pt.x}
                                        cy={pt.y}
                                        r="2.8"
                                        fill="#1565D8"
                                        stroke="#FFFFFF"
                                        strokeWidth="1"
                                    />
                                ))}
                            </svg>
                        </div>

                        <div className="sm:col-span-5 flex flex-col gap-1.5 text-[10.5px]">
                            <div className="bg-emerald-50 border border-emerald-300 rounded p-2">
                                <div className="font-extrabold text-emerald-900 uppercase text-[10px] mb-1">
                                    + Kekuatan Utama
                                </div>
                                <ul className="space-y-1 text-emerald-900">
                                    <li>✓ Presensi: <strong>{stats.attendance_rate}%</strong></li>
                                    <li>✓ <strong>{subjectsCount} Mapel</strong> & {competencyCount} Level</li>
                                    <li>✓ <strong>{stats.total_passed_topics}</strong> Topik Tuntas</li>
                                </ul>
                            </div>

                            <div className="bg-blue-50 border border-blue-300 rounded p-2">
                                <div className="font-extrabold text-blue-900 uppercase text-[10px] mb-1">
                                    Mata Pelajaran Diampu
                                </div>
                                <div className="text-blue-900 leading-snug line-clamp-3">
                                    {employee.subjects && employee.subjects.length > 0
                                        ? employee.subjects.map((s) => s.name).join(', ')
                                        : 'Belum ada mapel yang ditugaskan.'}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel 3B: Siswa Binaan & Progres Mastery */}
                <div className="fm-panel p-2.5 flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
                    <div className="flex flex-col flex-1 min-h-0">
                        <div className="flex items-center justify-between pb-1.5 mb-1 border-b border-gray-300 shrink-0">
                            <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                                Siswa Bimbingan & Mastery ({mentoredProgress.length})
                            </span>
                            <button
                                type="button"
                                onClick={() => onSelectTab('students')}
                                className="text-[10px] font-bold text-blue-700 hover:underline"
                            >
                                Semua Binaan →
                            </button>
                        </div>

                        <div className="overflow-auto flex-1 min-h-0">
                            {mentoredProgress.length > 0 ? (
                                <table className="w-full text-left fm-table">
                                    <thead className="sticky top-0 bg-[#E2E7ED] z-10">
                                        <tr>
                                            <th>Siswa</th>
                                            <th>Mapel / Topik</th>
                                            <th className="text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {mentoredProgress.slice(0, 7).map((mp) => (
                                            <tr key={mp.id}>
                                                <td className="font-bold text-gray-900 truncate max-w-[110px]">
                                                    {mp.student?.id ? (
                                                        <Link
                                                            href={route('students.show', mp.student.id)}
                                                            className="text-blue-800 hover:underline"
                                                        >
                                                            {mp.student.name}
                                                        </Link>
                                                    ) : (
                                                        '-'
                                                    )}
                                                </td>
                                                <td className="text-gray-700 truncate max-w-[130px]">
                                                    {mp.subject?.name || '-'} ({mp.level?.name || '-'})
                                                </td>
                                                <td className="text-right">
                                                    <span
                                                        className={`px-1.5 py-0.2 rounded text-[9.5px] font-extrabold uppercase ${
                                                            mp.status === 'tuntas'
                                                                ? 'bg-emerald-100 text-emerald-800'
                                                                : mp.status === 'sedang_belajar'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-gray-200 text-gray-700'
                                                        }`}
                                                    >
                                                        {mp.status.replace('_', ' ')}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="h-full min-h-[100px] flex items-center justify-center text-center bg-white border border-gray-300 rounded p-3 text-[11px] text-gray-500">
                                    Belum ada catatan progres mastery siswa yang dibimbing.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="shrink-0 pt-2 mt-1.5 border-t border-gray-300 grid grid-cols-4 gap-1.5 text-center">
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Jadwal</div>
                            <div className="text-xs font-extrabold text-gray-900">{stats.total_active_schedules}</div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Rombel</div>
                            <div className="text-xs font-extrabold text-gray-900">{stats.total_classes_taught}</div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Binaan</div>
                            <div className="text-xs font-extrabold text-blue-700">{stats.total_mentored_students}</div>
                        </div>
                        <div className="bg-white border border-gray-300 rounded py-1 px-1.5">
                            <div className="text-[9.5px] text-gray-500 font-semibold uppercase">Presensi</div>
                            <div className="text-xs font-extrabold text-emerald-700">{stats.attendance_rate}%</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { TrialClassItem } from '@/types';
import { TrialObservationAspectItem } from './CustomAspectModal';
import React from 'react';

interface RubricScoreRow {
    umum: number;
    guru: number;
    teman: number;
    benda: number;
    semua_orang: number;
    benda_luar: number;
    selected_option?: string;
    text_notes?: string;
}

interface AcademicRow {
    level: 'pre' | 'level_1' | 'level_2' | 'level_3' | 'level_4' | '';
    keterangan: string;
}

interface ObservationSheetData {
    data_trial?: {
        guru_akademis?: string;
        guru_playground?: string;
        status_sekolah?: 'sekolah' | 'tidak_sekolah';
    };
    hasil_akademis?: {
        baca?: AcademicRow;
        matematika?: AcademicRow;
        tulis?: AcademicRow;
    };
    catatan_akademis?: string;
    minat_bakat?: string;
    catatan_sosial?: string;
    aspek_observasi?: Record<string, RubricScoreRow>;
    hasil_akhir?: {
        kesimpulan?: string;
        program_yang_diambil?: string;
        shadow_teacher_needed?: boolean;
        jadwal?: string;
    };
}

interface ObservationPhysicalSheetProps {
    trialClass: TrialClassItem;
    observationAspects?: TrialObservationAspectItem[];
}

export default function ObservationPhysicalSheet({
    trialClass,
    observationAspects = [],
}: ObservationPhysicalSheetProps) {
    const sheet: ObservationSheetData = trialClass.observation_sheet_data || {};
    const dataTrial = sheet.data_trial || {};
    const hasilAkademis = sheet.hasil_akademis || {};
    const aspekObservasi = sheet.aspek_observasi || {};
    const hasilAkhir = sheet.hasil_akhir || {};

    const statusSekolah = dataTrial.status_sekolah || 'sekolah';
    const isSekolah = statusSekolah === 'sekolah';
    const shadowNeeded = hasilAkhir.shadow_teacher_needed ?? false;

    const formattedDate = trialClass.scheduled_date
        ? new Date(trialClass.scheduled_date).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
          })
        : new Date().toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
          });

    return (
        <div className="max-w-[210mm] mx-auto p-6 sm:p-10 bg-white border border-slate-300 rounded-xl shadow-md print:border-none print:shadow-none print:rounded-none print:m-0 print:p-0 text-black font-sans leading-normal">
            {/* 1. KOP SURAT YAYASAN HABIBIE DAN HATTA */}
            <div className="flex items-center justify-between pb-2 border-b-2 border-black">
                <div className="w-16 h-16 flex items-center justify-center border-2 border-black rounded-full text-center p-1 shrink-0 font-serif">
                    <div className="text-[10px] font-bold leading-tight uppercase">
                        <span className="block border-b border-black">HABIBIE</span>
                        <span className="block text-sm font-black">HS</span>
                        <span className="block text-[8px]">SCHOOL</span>
                    </div>
                </div>

                <div className="text-center flex-1 px-4">
                    <h2 className="text-base font-serif tracking-wide text-black uppercase font-bold">
                        YAYASAN HABIBIE DAN HATTA
                    </h2>
                    <h1 className="text-xl font-serif font-black tracking-wider text-black uppercase">
                        HABIBIE SCHOOL
                    </h1>
                    <p className="text-[10px] text-black mt-0.5 font-sans">
                        Telp : 082323903000 , Email : YayasanHabibieHatta@gmail.com
                    </p>
                </div>

                <div className="w-16 h-14 flex flex-col items-center justify-center border border-black rounded-lg p-1 shrink-0 bg-white">
                    <div className="w-10 h-5 border-t-4 border-r-4 border-l-4 border-amber-500 rounded-t-full flex items-center justify-center">
                        <span className="text-[7px] font-bold text-amber-700">🌈</span>
                    </div>
                    <span className="text-[8px] font-black uppercase tracking-tighter text-black mt-0.5">
                        HABIBIE
                    </span>
                </div>
            </div>
            <div className="border-b border-black mt-0.5 mb-3" />

            {/* 2. JUDUL LEMBAR */}
            <div className="text-center my-3">
                <h2 className="text-lg font-bold text-black tracking-tight inline-block border-b-2 border-black pb-0.5">
                    Trial Kemampuan Anak
                </h2>
            </div>

            {/* 3. FIELDSET BOX: DATA TRIAL CLASS */}
            <div className="relative border border-black p-3 pt-4 mb-3">
                <span className="absolute -top-2.5 left-4 bg-white px-1.5 text-xs font-bold text-black">
                    Data Trial Class
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs">
                    <div>
                        <span className="w-32 inline-block font-medium">Nama Anak</span>
                        <span className="font-bold">: {trialClass.student_name}</span>
                    </div>
                    <div>
                        <span className="w-32 inline-block font-medium">Guru Akademis</span>
                        <span className="font-semibold">: {dataTrial.guru_akademis || '-'}</span>
                    </div>
                    <div>
                        <span className="w-32 inline-block font-medium">Usia</span>
                        <span className="font-semibold">
                            : {trialClass.birth_date ? `${trialClass.birth_date.substring(0, 10)}` : '-'}
                        </span>
                    </div>
                    <div>
                        <span className="w-32 inline-block font-medium">Guru Playground</span>
                        <span className="font-semibold">: {dataTrial.guru_playground || '-'}</span>
                    </div>
                    <div>
                        <span className="w-32 inline-block font-medium">Tanggal Trial Class</span>
                        <span className="font-semibold">: {formattedDate}</span>
                    </div>
                    <div />
                </div>

                <div className="text-center mt-2.5 pt-1.5 border-t border-dashed border-gray-400 text-xs italic font-medium">
                    <span>
                        {isSekolah ? (
                            <>
                                <span className="font-bold not-italic">Sekolah</span>
                                <span> / </span>
                                <span className="line-through text-gray-500 decoration-black decoration-2">
                                    Tidak Sekolah
                                </span>
                            </>
                        ) : (
                            <>
                                <span className="line-through text-gray-500 decoration-black decoration-2">
                                    Sekolah
                                </span>
                                <span> / </span>
                                <span className="font-bold not-italic">Tidak Sekolah</span>
                            </>
                        )}
                    </span>
                    <span className="text-[11px] text-gray-600 not-italic ml-2">(Coret salah satu)</span>
                </div>
            </div>

            {/* 4. TABEL: HASIL TRIAL CLASS (CAPAIAN AKADEMIS) */}
            <div className="mb-3 overflow-x-auto">
                <div className="text-xs font-bold text-black mb-1">Hasil Trial Class</div>
                <table className="w-full text-left text-xs border-collapse border border-black">
                    <thead>
                        <tr className="bg-gray-100 font-bold text-center border-b border-black">
                            <th className="border border-black py-1 px-2 text-left w-28">Akademis</th>
                            <th className="border border-black py-1 px-1.5 w-12">Pre</th>
                            <th className="border border-black py-1 px-1.5 w-14">Level 1</th>
                            <th className="border border-black py-1 px-1.5 w-14">Level 2</th>
                            <th className="border border-black py-1 px-1.5 w-14">Level 3</th>
                            <th className="border border-black py-1 px-1.5 w-14">Level 4</th>
                            <th className="border border-black py-1 px-2 text-left">Keterangan</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(['baca', 'matematika', 'tulis'] as const).map((subjectKey) => {
                            const row = hasilAkademis[subjectKey] || { level: '', keterangan: '' };
                            const titleLabel =
                                subjectKey === 'baca'
                                    ? 'Baca'
                                    : subjectKey === 'matematika'
                                    ? 'Matematika'
                                    : 'Tulis';

                            return (
                                <tr key={subjectKey} className="border-b border-black">
                                    <td className="border border-black py-1 px-2 font-bold">{titleLabel}</td>
                                    <td className="border border-black py-1 px-1 text-center font-bold">
                                        {row.level === 'pre' ? '✓' : ''}
                                    </td>
                                    <td className="border border-black py-1 px-1 text-center font-bold">
                                        {row.level === 'level_1' ? '✓' : ''}
                                    </td>
                                    <td className="border border-black py-1 px-1 text-center font-bold">
                                        {row.level === 'level_2' ? '✓' : ''}
                                    </td>
                                    <td className="border border-black py-1 px-1 text-center font-bold">
                                        {row.level === 'level_3' ? '✓' : ''}
                                    </td>
                                    <td className="border border-black py-1 px-1 text-center font-bold">
                                        {row.level === 'level_4' ? '✓' : ''}
                                    </td>
                                    <td className="border border-black py-1 px-2 text-[11px]">
                                        {row.keterangan || '-'}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* 5. BOX CATATAN AKADEMIS & SOSIAL */}
            <div className="space-y-2 mb-3">
                <div className="relative border border-black p-2.5 pt-3">
                    <span className="absolute -top-2 left-4 bg-white px-1.5 text-[11px] font-bold text-black">
                        Akademis
                    </span>
                    <div className="text-xs space-y-1 text-gray-900 min-h-[36px]">
                        {sheet.catatan_akademis ? (
                            sheet.catatan_akademis
                                .split('\n')
                                .filter((l) => l.trim())
                                .map((line, i) => (
                                    <div key={i} className="flex items-start gap-1">
                                        <span>{line.startsWith('-') ? '' : '- '}</span>
                                        <span>{line}</span>
                                    </div>
                                ))
                        ) : (
                            <p className="italic text-gray-400">- Belum ada catatan akademis khusus -</p>
                        )}
                    </div>
                </div>

                <div className="relative border border-black p-2.5 pt-3">
                    <span className="absolute -top-2 left-4 bg-white px-1.5 text-[11px] font-bold text-black">
                        Sosial
                    </span>
                    <div className="grid grid-cols-12 gap-3 text-xs min-h-[36px]">
                        <div className="col-span-5 border-r border-gray-300 pr-2">
                            <div className="text-[10px] font-bold text-gray-600 uppercase mb-1">
                                Minat &amp; Bakat:
                            </div>
                            {sheet.minat_bakat ? (
                                sheet.minat_bakat
                                    .split('\n')
                                    .filter((l) => l.trim())
                                    .map((line, i) => (
                                        <div key={i} className="text-[11px]">
                                            {line.startsWith('-') ? line : `- ${line}`}
                                        </div>
                                    ))
                            ) : (
                                <span className="italic text-gray-400 text-[11px]">-</span>
                            )}
                        </div>

                        <div className="col-span-7">
                            <div className="text-[10px] font-bold text-gray-600 uppercase mb-1">
                                Catatan Sosial:
                            </div>
                            <p className="text-[11px] leading-relaxed">
                                {sheet.catatan_sosial || '-'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 6. TABEL MATRIKS ASPEK PENGAMATAN PERILAKU */}
            <div className="mb-3 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse border border-black">
                    <thead>
                        <tr className="bg-gray-100 font-bold text-center border-b border-black">
                            <th rowSpan={2} className="border border-black py-1.5 px-3 text-left w-72">
                                Aspek
                            </th>
                            <th rowSpan={2} className="border border-black py-1 px-1.5 w-12 text-center">
                                Umum
                            </th>
                            <th colSpan={3} className="border border-black py-1 px-2 text-center">
                                Dalam Kelas
                            </th>
                            <th colSpan={2} className="border border-black py-1 px-2 text-center">
                                Luar Kelas
                            </th>
                        </tr>
                        <tr className="bg-gray-50 text-[10px] font-bold text-center border-b border-black">
                            <th className="border border-black py-1 px-1 w-11">Guru</th>
                            <th className="border border-black py-1 px-1 w-11">Teman</th>
                            <th className="border border-black py-1 px-1 w-11">Benda</th>
                            <th className="border border-black py-1 px-1 w-12">Semua org</th>
                            <th className="border border-black py-1 px-1 w-11">Benda</th>
                        </tr>
                    </thead>
                    <tbody>
                        {observationAspects.map((asp) => {
                            const aspectKey = asp.code || `aspect_${asp.id}`;
                            const rowScore = aspekObservasi[aspectKey] || {
                                umum: asp.default_score ?? 4,
                                guru: asp.default_score ?? 4,
                                teman: asp.default_score ?? 4,
                                benda: asp.default_score ?? 4,
                                semua_orang: asp.default_score ?? 4,
                                benda_luar: asp.default_score ?? 4,
                                selected_option:
                                    asp.options && asp.options.length > 0 ? asp.options[0] : '',
                                text_notes: '',
                            };

                            if (asp.type === 'heading') {
                                return (
                                    <tr key={aspectKey} className="bg-gray-200 border-b border-black">
                                        <td colSpan={7} className="py-1 px-3 font-bold text-black uppercase text-[11px]">
                                            📌 {asp.title || 'Judul Seksi'}
                                        </td>
                                    </tr>
                                );
                            }

                            const hasOptions =
                                (asp.type === 'option' ||
                                    asp.type === 'option_and_matrix' ||
                                    asp.type === 'dropdown') &&
                                asp.options &&
                                asp.options.length > 0;

                            return (
                                <tr key={aspectKey} className="border-b border-black">
                                    <td className="border border-black py-1 px-2.5 align-middle leading-snug">
                                        {asp.title && (
                                            <div className="font-bold text-[11px] text-black">
                                                {asp.title}
                                            </div>
                                        )}

                                        {hasOptions && (
                                            <div className="text-[11px] text-black mt-0.5">
                                                {asp.options!.map((opt, oIdx) => {
                                                    const isSelected = rowScore.selected_option === opt;
                                                    return (
                                                        <React.Fragment key={oIdx}>
                                                            {oIdx > 0 && <span className="font-bold"> / </span>}
                                                            <span
                                                                className={
                                                                    isSelected
                                                                        ? 'font-bold underline decoration-indigo-600 decoration-1 text-black'
                                                                        : 'line-through text-gray-500 decoration-black decoration-1'
                                                                }
                                                            >
                                                                {opt}
                                                            </span>
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {asp.type === 'text' && rowScore.text_notes && (
                                            <div className="text-[10px] text-gray-700 italic mt-0.5">
                                                Catatan: {rowScore.text_notes}
                                            </div>
                                        )}
                                    </td>

                                    {asp.has_environment_matrix ? (
                                        <>
                                            <td className="border border-black py-1 px-1 text-center font-bold font-mono">
                                                {rowScore.umum ?? 4}
                                            </td>
                                            <td className="border border-black py-1 px-1 text-center font-bold font-mono">
                                                {rowScore.guru ?? 4}
                                            </td>
                                            <td className="border border-black py-1 px-1 text-center font-bold font-mono">
                                                {rowScore.teman ?? 4}
                                            </td>
                                            <td className="border border-black py-1 px-1 text-center font-bold font-mono">
                                                {rowScore.benda ?? 4}
                                            </td>
                                            <td className="border border-black py-1 px-1 text-center font-bold font-mono">
                                                {rowScore.semua_orang ?? 4}
                                            </td>
                                            <td className="border border-black py-1 px-1 text-center font-bold font-mono">
                                                {rowScore.benda_luar ?? 4}
                                            </td>
                                        </>
                                    ) : (
                                        <td colSpan={6} className="border border-black text-center text-gray-400">
                                            -
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* 7. FIELDSET BOX: HASIL AKHIR */}
            <div className="relative border border-black p-3 pt-4 text-xs">
                <span className="absolute -top-2.5 left-4 bg-white px-1.5 text-xs font-bold text-black">
                    Hasil Akhir
                </span>

                <div className="space-y-1.5">
                    <div className="flex items-start">
                        <span className="w-40 font-medium shrink-0">Kesimpulan</span>
                        <span className="font-semibold">: {hasilAkhir.kesimpulan || '-'}</span>
                    </div>
                    <div className="flex items-center">
                        <span className="w-40 font-medium shrink-0">Program Yang Diambil</span>
                        <span className="font-semibold">: {hasilAkhir.program_yang_diambil || '-'}</span>
                    </div>
                    <div className="flex items-center">
                        <span className="w-40 font-medium shrink-0">Jadwal</span>
                        <span className="font-semibold">: {hasilAkhir.jadwal || '-'}</span>
                    </div>
                    <div className="flex items-center">
                        <span className="w-40 font-medium shrink-0">Shadow Teacher</span>
                        <span className="font-medium">
                            :{' '}
                            {shadowNeeded ? (
                                <>
                                    <span className="font-bold">Dibutuhkan</span>
                                    <span> / </span>
                                    <span className="line-through text-gray-500 decoration-black decoration-2">
                                        Tidak Dibutuhkan
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span className="line-through text-gray-500 decoration-black decoration-2">
                                        Dibutuhkan
                                    </span>
                                    <span> / </span>
                                    <span className="font-bold">Tidak Dibutuhkan</span>
                                </>
                            )}
                        </span>
                    </div>
                </div>

                <div className="flex justify-end mt-4">
                    <div className="text-center w-52">
                        <p className="font-mono text-xs">(...........................................)</p>
                        <p className="text-[10px] text-gray-600 mt-1">Guru Pendamping / Evaluator</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { Student, StudentPaymentItem, SystemSettings } from '@/types';
import React from 'react';
import { formatRupiah, toWords } from '../types';

interface Props {
    payment: StudentPaymentItem | null;
    student: Student;
    school?: SystemSettings & Record<string, any>;
    onClose: () => void;
}

export default function PaymentReceiptModal({ payment, student, school, onClose }: Props) {
    if (!payment) return null;

    const schoolLogoUrl = school?.school_logo_url || (school?.school_logo ? `/storage/${school.school_logo}` : null);

    return (
        <Modal show={Boolean(payment)} onClose={onClose} maxWidth="3xl">
            <div className="p-6 sm:p-8 space-y-6">
                {/* 1. KOP RESMI SEKOLAH & STATUS KUITANSI */}
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4 border-b-2 border-slate-900 pb-5">
                    <div className="flex items-center gap-4">
                        {schoolLogoUrl ? (
                            <img
                                src={schoolLogoUrl}
                                alt="Logo Sekolah"
                                className="h-16 w-16 object-contain rounded-xl border border-slate-100 p-0.5 bg-white shadow-2xs"
                            />
                        ) : (
                            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-2xl tracking-tighter shadow-xs">
                                {school?.school_name?.slice(0, 2).toUpperCase() || 'SMK'}
                            </div>
                        )}
                        <div>
                            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">
                                {school?.school_name || 'SISTEM MANAJEMEN SEKOLAH'}
                            </h2>
                            <p className="text-xs text-slate-600 max-w-md mt-0.5">
                                {school?.school_address || 'Jl. Pendidikan No. 1, Kota Mandiri'}
                            </p>
                            <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                                {school?.school_phone && <span>Telp: {school.school_phone}</span>}
                                {school?.school_email && <span>• Email: {school.school_email}</span>}
                                {school?.school_website && <span>• Web: {school.school_website}</span>}
                            </div>
                        </div>
                    </div>
                    <div className="text-right self-end sm:self-start">
                        <div className="inline-block rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-emerald-800">
                            STATUS: LUNAS / SAH
                        </div>
                        <div className="mt-1 font-mono text-xs text-slate-500">
                            No: {payment.payment_number}
                        </div>
                    </div>
                </div>

                {/* 2. JUDUL DOKUMEN */}
                <div className="text-center pt-1 pb-2">
                    <h1 className="text-lg font-black tracking-wide uppercase text-slate-900">
                        KUITANSI PEMBAYARAN RESMI BIAYA PENDIDIKAN
                    </h1>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                        Telah terima dari Wali Murid / Siswa pada tanggal: {payment.payment_date}
                    </p>
                </div>

                {/* 3. INFORMASI SISWA & RINCIAN PENERIMAAN */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                        <div>
                            <span className="text-slate-500 font-medium">Nama Siswa:</span>{' '}
                            <span className="font-bold text-slate-900 text-sm">{student.name}</span>
                        </div>
                        <div>
                            <span className="text-slate-500 font-medium">Kelas / Rombel:</span>{' '}
                            <span className="font-semibold text-slate-800">
                                {student.current_class?.name || 'Tanpa Rombel'}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-500 font-medium">NIS / NISN:</span>{' '}
                            <span className="font-mono font-semibold text-slate-800">
                                {student.nis || '-'} / {student.nisn || '-'}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-500 font-medium">Jalur Pembelajaran:</span>{' '}
                            <span className="font-semibold uppercase text-indigo-700">
                                {student.learning_type || 'Reguler'}
                            </span>
                        </div>
                        <div>
                            <span className="text-slate-500 font-medium">Metode Pembayaran:</span>{' '}
                            <span className="font-semibold uppercase text-slate-800">
                                {payment.payment_method.replace('_', ' ')}
                            </span>
                            {payment.reference_number && (
                                <span className="ml-1 font-mono text-slate-500">
                                    (Ref: {payment.reference_number})
                                </span>
                            )}
                        </div>
                        <div>
                            <span className="text-slate-500 font-medium">Petugas Penerima:</span>{' '}
                            <span className="font-semibold text-slate-800">
                                {payment.recorded_by_user?.name || 'Kasir Keuangan Sekolah'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 4. TABEL RINCIAN NOMINAL & STATUS SISA */}
                <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-100 font-bold uppercase tracking-wider text-[11px] text-slate-600">
                            <tr>
                                <th className="px-4 py-2.5">Deskripsi Tagihan / Pos Biaya</th>
                                <th className="px-4 py-2.5 text-right">Nilai Tagihan</th>
                                <th className="px-4 py-2.5 text-right">Terbayar Lalu</th>
                                <th className="px-4 py-2.5 text-right bg-emerald-50 text-emerald-900">
                                    Dibayar Saat Ini
                                </th>
                                <th className="px-4 py-2.5 text-right">Sisa Kewajiban</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                            <tr>
                                <td className="px-4 py-3 font-medium text-slate-900">
                                    {payment.student_invoice?.title || 'Pembayaran Tagihan Sekolah'}
                                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                                        Invoice: {payment.student_invoice?.invoice_number || '-'}
                                    </div>
                                    {payment.notes && (
                                        <div className="text-[11px] text-slate-500 italic mt-0.5">
                                            Catatan: &quot;{payment.notes}&quot;
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-3 text-right font-mono text-slate-700">
                                    {formatRupiah(payment.student_invoice?.total_amount || payment.amount)}
                                </td>
                                <td className="px-4 py-3 text-right font-mono text-slate-500">
                                    {formatRupiah(
                                        Math.max(
                                            0,
                                            (payment.student_invoice?.paid_amount || payment.amount) -
                                                payment.amount
                                        )
                                    )}
                                </td>
                                <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700 bg-emerald-50/50 text-sm">
                                    {formatRupiah(payment.amount)}
                                </td>
                                <td className="px-4 py-3 text-right font-mono font-bold text-slate-800">
                                    {formatRupiah(payment.student_invoice?.remaining_amount || 0)}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {/* 5. TERBILANG */}
                <div className="rounded-xl border border-dashed border-slate-300 bg-amber-50/60 p-4 text-xs">
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                        Jumlah Pembayaran Diterima (Terbilang):
                    </span>
                    <div className="font-semibold italic text-amber-900 text-sm mt-0.5">
                        &quot;{toWords(payment.amount)}&quot;
                    </div>
                </div>

                {/* 6. STEMPEL VALIDASI, QR CODE & TANDA TANGAN */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
                    <div className="flex items-center gap-4">
                        {/* Stylized QR Code SVG */}
                        <div className="p-2 border border-slate-200 rounded-xl bg-white shadow-xs flex flex-col items-center shrink-0">
                            <svg className="w-16 h-16 text-slate-800" viewBox="0 0 100 100" fill="currentColor">
                                <rect x="5" y="5" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" rx="3" />
                                <rect x="14" y="14" width="12" height="12" />
                                <rect x="65" y="5" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" rx="3" />
                                <rect x="74" y="14" width="12" height="12" />
                                <rect x="5" y="65" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" rx="3" />
                                <rect x="14" y="74" width="12" height="12" />
                                <rect x="42" y="8" width="8" height="8" />
                                <rect x="50" y="20" width="8" height="8" />
                                <rect x="42" y="32" width="8" height="8" />
                                <rect x="10" y="44" width="8" height="8" />
                                <rect x="22" y="48" width="8" height="8" />
                                <rect x="36" y="44" width="8" height="8" />
                                <rect x="48" y="48" width="8" height="8" />
                                <rect x="60" y="44" width="8" height="8" />
                                <rect x="72" y="48" width="8" height="8" />
                                <rect x="84" y="44" width="8" height="8" />
                                <rect x="45" y="60" width="8" height="8" />
                                <rect x="58" y="65" width="8" height="8" />
                                <rect x="48" y="78" width="8" height="8" />
                                <rect x="70" y="70" width="8" height="8" />
                            </svg>
                            <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-tighter mt-1">
                                VERIFIED RESMI
                            </span>
                        </div>
                        <div className="text-[11px] text-slate-500 max-w-xs space-y-1">
                            <p>
                                Kuitansi sah ini dihasilkan secara elektronik oleh sistem informasi sekolah dan sah tanpa stempel basah manual.
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                                ID Pembayaran: #{payment.id} • Ref: {payment.payment_number}
                            </p>
                        </div>
                    </div>

                    <div className="text-right text-xs self-end sm:self-center">
                        <div className="text-slate-500">Diterima dan disahkan oleh:</div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                            {school?.finance_treasurer_name ? 'Bendahara Sekolah' : 'Kasir Keuangan Sekolah'}
                        </div>
                        <div className="h-14 flex items-end justify-end">
                            <div className="w-44 border-b border-slate-400 text-center font-bold text-slate-900 pb-1">
                                {payment.recorded_by_user?.name || school?.finance_treasurer_name || 'Kasir Sekolah'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tombol Aksi Kuitansi */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2 print:hidden">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Tutup Kuitansi
                    </SecondaryButton>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span>Cetak / Simpan PDF</span>
                    </button>
                </div>
            </div>
        </Modal>
    );
}

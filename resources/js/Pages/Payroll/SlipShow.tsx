import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatCurrency, formatDate } from '@/Utils/formatters';
import { Head, Link } from '@inertiajs/react';

interface SlipProps {
    slip: {
        id: number;
        slip_number: string;
        present_days: number;
        late_days: number;
        absent_days: number;
        leave_days: number;
        teaching_hours: number;
        base_salary: number;
        teaching_rate_per_hour: number;
        teaching_honor_amount: number;
        transport_allowance: number;
        meal_allowance: number;
        position_allowance: number;
        other_allowance: number;
        performance_bonus: number;
        bonus_notes: string | null;
        gross_amount: number;
        late_deduction: number;
        absent_deduction: number;
        cash_advance_deduction: number;
        bpjs_or_tax_deduction: number;
        other_deduction: number;
        deduction_notes: string | null;
        total_deduction: number;
        net_amount: number;
        status: 'draft' | 'published' | 'paid';
        employee_snapshot: {
            name?: string;
            nip?: string;
            type?: string;
            employment_status?: string;
            homeroom_class?: string;
            bank_name?: string;
            bank_account_number?: string;
            bank_account_holder?: string;
        } | null;
        employee?: {
            id: number;
            name: string;
            nip: string | null;
            type: string;
            employment_status: string;
        };
        payroll_run?: {
            id: number;
            period_code: string;
            month: number;
            year: number;
            period_start_date: string;
            period_end_date: string;
            paid_at: string | null;
        };
    };
    schoolProfile: {
        name: string;
        address: string;
        phone: string;
        email: string;
        principal_name: string;
    };
}

const MONTH_LABELS: Record<number, string> = {
    1: 'Januari',
    2: 'Februari',
    3: 'Maret',
    4: 'April',
    5: 'Mei',
    6: 'Juni',
    7: 'Juli',
    8: 'Agustus',
    9: 'September',
    10: 'Oktober',
    11: 'November',
    12: 'Desember',
};

export default function SlipShow({ slip, schoolProfile }: SlipProps) {
    const snap = slip.employee_snapshot || {};
    const empName = snap.name || slip.employee?.name || '-';
    const empNip = snap.nip || slip.employee?.nip || '-';
    const empType = (snap.type || slip.employee?.type || 'staf').toUpperCase();
    const empStatus = (snap.employment_status || slip.employee?.employment_status || 'tetap').toUpperCase();
    const periodLabel = slip.payroll_run
        ? `${MONTH_LABELS[slip.payroll_run.month]} ${slip.payroll_run.year}`
        : '-';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between print:hidden">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Slip Gaji Digital: {slip.slip_number}</h2>
                        <p className="text-xs text-slate-500">Periode {periodLabel} • Siap Cetak / Simpan sebagai PDF</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('payroll.index')}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
                        >
                            ← Kembali
                        </Link>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
                        >
                            🖨️ Cetak / Simpan PDF
                        </button>
                    </div>
                </div>
            }
        >
            <Head title={`Slip Gaji ${slip.slip_number}`} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 print:p-0">
                <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-xs p-8 print:shadow-none print:border-none print:p-0">
                {/* Kop Surat Sekolah */}
                <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-start justify-between">
                    <div>
                        <h1 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
                            {schoolProfile.name}
                        </h1>
                        <p className="text-xs text-slate-600 mt-0.5">{schoolProfile.address}</p>
                        <p className="text-xs text-slate-500">
                            Telp: {schoolProfile.phone} • Email: {schoolProfile.email}
                        </p>
                    </div>
                    <div className="text-right">
                        <span className="inline-block px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold uppercase tracking-wider">
                            SLIP GAJI RESMI
                        </span>
                        <p className="text-xs font-semibold text-slate-700 mt-1">{slip.slip_number}</p>
                        <p className="text-[11px] text-slate-500">Periode: {periodLabel}</p>
                    </div>
                </div>

                {/* Identitas Pegawai & Rekap Presensi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 text-xs">
                    <div className="space-y-1.5">
                        <div className="flex justify-between">
                            <span className="text-slate-500">Nama Pegawai:</span>
                            <span className="font-bold text-slate-900">{empName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">NIP / ID Staf:</span>
                            <span className="font-medium text-slate-800">{empNip}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Kategori / Status:</span>
                            <span className="font-medium text-slate-800">
                                {empType} ({empStatus})
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Rekening Penerima:</span>
                            <span className="font-medium text-slate-800">
                                {snap.bank_name ? `${snap.bank_name} - ${snap.bank_account_number}` : 'Tunai / Kas Sekolah'}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-1.5 sm:border-l sm:border-slate-200 sm:pl-4">
                        <div className="flex justify-between">
                            <span className="text-slate-500">Kehadiran (Hadir / Terlambat):</span>
                            <span className="font-semibold text-slate-800">
                                {slip.present_days} Hari / {slip.late_days} Hari
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Izin/Sakit / Alpa:</span>
                            <span className="font-semibold text-slate-800">
                                {slip.leave_days} Hari / {slip.absent_days} Hari
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Realisasi Jam Mengajar KBM:</span>
                            <span className="font-bold text-indigo-700">{slip.teaching_hours} Jam</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Status Pembayaran:</span>
                            <span className="font-bold uppercase text-emerald-700">{slip.status}</span>
                        </div>
                    </div>
                </div>

                {/* Tabel Dua Kolom: Penerimaan vs Potongan */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs mb-6">
                    {/* Kolom Penerimaan */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="bg-emerald-50 px-4 py-2.5 border-b border-emerald-100 font-bold text-emerald-900 uppercase">
                            A. Rincian Penerimaan (Earnings)
                        </div>
                        <div className="p-4 space-y-2.5">
                            <div className="flex justify-between">
                                <span className="text-slate-600">Gaji Pokok Bulanan</span>
                                <span className="font-semibold text-slate-900">{formatCurrency(slip.base_salary)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">
                                    Honor Mengajar ({slip.teaching_hours} jam × {formatCurrency(slip.teaching_rate_per_hour)})
                                </span>
                                <span className="font-semibold text-slate-900">{formatCurrency(slip.teaching_honor_amount)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Tunjangan Transportasi</span>
                                <span className="font-semibold text-slate-900">{formatCurrency(slip.transport_allowance)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Tunjangan Makan</span>
                                <span className="font-semibold text-slate-900">{formatCurrency(slip.meal_allowance)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Tunjangan Jabatan</span>
                                <span className="font-semibold text-slate-900">{formatCurrency(slip.position_allowance)}</span>
                            </div>
                            {slip.other_allowance > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Tunjangan Lainnya</span>
                                    <span className="font-semibold text-slate-900">{formatCurrency(slip.other_allowance)}</span>
                                </div>
                            )}
                            {slip.performance_bonus > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-emerald-700 font-medium">
                                        Bonus Performa {slip.bonus_notes ? `(${slip.bonus_notes})` : ''}
                                    </span>
                                    <span className="font-semibold text-emerald-700">{formatCurrency(slip.performance_bonus)}</span>
                                </div>
                            )}
                            <div className="pt-2.5 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                                <span>Total Penerimaan Bruto</span>
                                <span>{formatCurrency(slip.gross_amount)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Potongan */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                        <div className="bg-rose-50 px-4 py-2.5 border-b border-rose-100 font-bold text-rose-900 uppercase">
                            B. Rincian Potongan (Deductions)
                        </div>
                        <div className="p-4 space-y-2.5">
                            <div className="flex justify-between">
                                <span className="text-slate-600">Potongan Keterlambatan ({slip.late_days} hari)</span>
                                <span className="font-semibold text-rose-600">{formatCurrency(slip.late_deduction)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Potongan Ketidakhadiran / Alpa ({slip.absent_days} hari)</span>
                                <span className="font-semibold text-rose-600">{formatCurrency(slip.absent_deduction)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Cicilan Kasbon / Pinjaman</span>
                                <span className="font-semibold text-rose-600">{formatCurrency(slip.cash_advance_deduction)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600">Potongan BPJS / Pajak</span>
                                <span className="font-semibold text-rose-600">{formatCurrency(slip.bpjs_or_tax_deduction)}</span>
                            </div>
                            {slip.other_deduction > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-slate-600">
                                        Potongan Lainnya {slip.deduction_notes ? `(${slip.deduction_notes})` : ''}
                                    </span>
                                    <span className="font-semibold text-rose-600">{formatCurrency(slip.other_deduction)}</span>
                                </div>
                            )}
                            <div className="pt-2.5 border-t border-slate-200 flex justify-between font-bold text-rose-700">
                                <span>Total Potongan</span>
                                <span>{formatCurrency(slip.total_deduction)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Take Home Pay Box */}
                <div className="bg-indigo-950 text-white p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
                    <div>
                        <p className="text-xs uppercase tracking-wider text-indigo-200 font-semibold">
                            Penerimaan Bersih (Take Home Pay)
                        </p>
                        <p className="text-[11px] text-indigo-300">
                            Total Bruto ({formatCurrency(slip.gross_amount)}) dikurangi Total Potongan ({formatCurrency(slip.total_deduction)})
                        </p>
                    </div>
                    <div className="text-2xl font-extrabold tracking-tight text-emerald-400">
                        {formatCurrency(slip.net_amount)}
                    </div>
                </div>

                {/* Blok Tanda Tangan */}
                <div className="grid grid-cols-2 gap-8 text-xs text-center pt-4">
                    <div>
                        <p className="text-slate-500">Penerima,</p>
                        <div className="h-16" />
                        <p className="font-bold text-slate-900 underline">{empName}</p>
                        <p className="text-[11px] text-slate-500">NIP: {empNip}</p>
                    </div>
                    <div>
                        <p className="text-slate-500">
                            {slip.payroll_run?.paid_at ? `Dicairkan: ${formatDate(slip.payroll_run.paid_at)}` : 'Bagian Keuangan & Bendahara,'}
                        </p>
                        <div className="h-16" />
                        <p className="font-bold text-slate-900 underline">Bendahara Sekolah</p>
                        <p className="text-[11px] text-slate-500">{schoolProfile.name}</p>
                    </div>
                </div>
            </div>
            </div>
        </AuthenticatedLayout>
    );
}

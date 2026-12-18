import React from 'react';

interface Stats {
    pending_count: number;
    approved_month_count: number;
    on_leave_today_count: number;
    total_year: number;
}

interface Props {
    stats: Stats;
    currentStatusFilter: string;
    onSelectStatus: (status: string) => void;
}

export default function LeaveStatsCards({
    stats,
    currentStatusFilter,
    onSelectStatus,
}: Props) {
    const cards = [
        {
            id: 'menunggu_persetujuan',
            label: 'Menunggu Persetujuan',
            count: stats.pending_count,
            subtext: 'Perlu ditinjau kepala sekolah',
            icon: '⏳',
            bgColor: 'bg-amber-50/50 hover:bg-amber-50',
            textColor: 'text-amber-700',
            borderColor: 'border-amber-200',
            ringColor: 'ring-amber-500',
        },
        {
            id: 'disetujui',
            label: 'Disetujui Bulan Ini',
            count: stats.approved_month_count,
            subtext: 'Permohonan terkonfirmasi',
            icon: '✅',
            bgColor: 'bg-emerald-50/50 hover:bg-emerald-50',
            textColor: 'text-emerald-700',
            borderColor: 'border-emerald-200',
            ringColor: 'ring-emerald-500',
        },
        {
            id: 'today',
            label: 'Sedang Cuti Hari Ini',
            count: stats.on_leave_today_count,
            subtext: 'Pegawai tidak berdinas aktif',
            icon: '🏖️',
            bgColor: 'bg-blue-50/50 hover:bg-blue-50',
            textColor: 'text-blue-700',
            borderColor: 'border-blue-200',
            ringColor: 'ring-blue-500',
        },
        {
            id: 'all',
            label: 'Total Pengajuan Tahun Ini',
            count: stats.total_year,
            subtext: 'Akumulasi riwayat cuti staf',
            icon: '📋',
            bgColor: 'bg-slate-50/70 hover:bg-slate-50',
            textColor: 'text-slate-800',
            borderColor: 'border-slate-200',
            ringColor: 'ring-slate-500',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => {
                const isSelected =
                    currentStatusFilter === card.id ||
                    (card.id === 'all' && (!currentStatusFilter || currentStatusFilter === 'all'));

                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectStatus(card.id)}
                        className={`text-left rounded-2xl p-4 border transition-all shadow-2xs ${card.bgColor} ${card.borderColor} ${
                            isSelected ? `ring-2 ${card.ringColor} shadow-xs scale-[1.01]` : 'hover:scale-[1.005]'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                {card.label}
                            </span>
                            <span className="text-base">{card.icon}</span>
                        </div>
                        <div className={`text-2xl font-black ${card.textColor}`}>{card.count}</div>
                        <p className="text-[11px] text-slate-500 mt-1 font-medium">{card.subtext}</p>
                    </button>
                );
            })}
        </div>
    );
}

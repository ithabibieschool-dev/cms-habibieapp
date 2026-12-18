import React from 'react';

interface Props {
    totalEmployees: number;
    totalTeachers: number;
    totalStaff: number;
    totalPermanent: number;
    activeFilter: string;
    onSelectFilter: (filter: string) => void;
}

export default function EmployeeStatsCards({
    totalEmployees,
    totalTeachers,
    totalStaff,
    totalPermanent,
    activeFilter,
    onSelectFilter,
}: Props) {
    const cards = [
        {
            id: 'semua',
            label: 'Total Pegawai',
            count: totalEmployees,
            subtext: 'Aktif Terdaftar',
            icon: '👥',
            bgColor: 'bg-indigo-50/50 hover:bg-indigo-50',
            textColor: 'text-indigo-700',
            borderColor: 'border-indigo-100',
            ringColor: 'ring-indigo-500',
        },
        {
            id: 'guru',
            label: 'Guru / Pendidik',
            count: totalTeachers,
            subtext: 'Tenaga Pengajar KBM',
            icon: '👨‍🏫',
            bgColor: 'bg-blue-50/50 hover:bg-blue-50',
            textColor: 'text-blue-700',
            borderColor: 'border-blue-100',
            ringColor: 'ring-blue-500',
        },
        {
            id: 'staf',
            label: 'Staf & Tendik',
            count: totalStaff,
            subtext: 'Operasional & Tata Usaha',
            icon: '🏢',
            bgColor: 'bg-amber-50/50 hover:bg-amber-50',
            textColor: 'text-amber-700',
            borderColor: 'border-amber-100',
            ringColor: 'ring-amber-500',
        },
        {
            id: 'tetap',
            label: 'Pegawai Tetap',
            count: totalPermanent,
            subtext: 'Status Tetap Yayasan',
            icon: '🎖️',
            bgColor: 'bg-emerald-50/50 hover:bg-emerald-50',
            textColor: 'text-emerald-700',
            borderColor: 'border-emerald-100',
            ringColor: 'ring-emerald-500',
        },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => {
                const isSelected = activeFilter === card.id || (card.id === 'semua' && !activeFilter);
                return (
                    <button
                        key={card.id}
                        type="button"
                        onClick={() => onSelectFilter(card.id)}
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

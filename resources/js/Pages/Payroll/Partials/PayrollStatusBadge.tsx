import React from 'react';

interface Props {
    status: 'draft' | 'published' | 'paid';
}

const PayrollStatusBadge = React.memo(({ status }: Props) => {
    const map = {
        draft: { label: 'Draft (Belum Terbit)', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
        published: { label: 'Terbit di Portal Staf', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
        paid: { label: 'Lunas & Terserap ke Kas', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    };
    const item = map[status] || map.draft;
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${item.cls}`}>
            {item.label}
        </span>
    );
});

PayrollStatusBadge.displayName = 'PayrollStatusBadge';

export default PayrollStatusBadge;

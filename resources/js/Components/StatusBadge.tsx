import React from 'react';

export type StatusVariant = 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'purple' | 'neutral';

interface StatusBadgeProps {
    status?: StatusVariant;
    label: string;
    showDot?: boolean;
    className?: string;
}

const variantStyles: Record<StatusVariant, { badge: string; dot: string }> = {
    success: {
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
        dot: 'bg-emerald-500',
    },
    warning: {
        badge: 'bg-amber-50 text-amber-800 border-amber-200/80',
        dot: 'bg-amber-500',
    },
    danger: {
        badge: 'bg-rose-50 text-rose-800 border-rose-200/80',
        dot: 'bg-rose-500',
    },
    info: {
        badge: 'bg-sky-50 text-sky-800 border-sky-200/80',
        dot: 'bg-sky-500',
    },
    brand: {
        badge: 'bg-brand-light text-brand-primary border-brand-sky',
        dot: 'bg-brand-primary',
    },
    purple: {
        badge: 'bg-purple-50 text-purple-800 border-purple-200/80',
        dot: 'bg-purple-500',
    },
    neutral: {
        badge: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
    },
};

export default function StatusBadge({
    status = 'neutral',
    label,
    showDot = true,
    className = '',
}: StatusBadgeProps) {
    const config = variantStyles[status] || variantStyles.neutral;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.badge} ${className}`}
        >
            {showDot && <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${config.dot}`} />}
            <span>{label}</span>
        </span>
    );
}


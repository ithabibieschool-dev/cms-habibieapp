import { Link } from '@inertiajs/react';
import { formatPaginationLabel } from '@/Utils/sanitizeHtml';
import React from 'react';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationProps {
    links?: PaginationLink[];
    from?: number | null;
    to?: number | null;
    total?: number;
    currentPage?: number;
    lastPage?: number;
    itemLabel?: string;
}

export default function Pagination({
    links = [],
    from,
    to,
    total,
    currentPage,
    lastPage,
    itemLabel = 'data',
}: PaginationProps) {
    if (!links || links.length <= 3) {
        if (total !== undefined && total > 0 && from !== undefined && to !== undefined) {
            return (
                <div className="flex items-center justify-between border-t border-line-subtle bg-slate-50/70 px-4 py-3 text-xs text-ink-muted">
                    <div>
                        Menampilkan <span className="font-semibold text-ink-main">{from || 0}</span> -{' '}
                        <span className="font-semibold text-ink-main">{to || 0}</span> dari{' '}
                        <span className="font-bold text-ink-main">{total}</span> {itemLabel}
                    </div>
                </div>
            );
        }
        return null;
    }

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-line-subtle bg-slate-50/70 px-4 py-3 gap-3">
            <div className="text-xs text-ink-muted">
                {total !== undefined && from !== undefined && to !== undefined ? (
                    <>
                        Menampilkan <span className="font-semibold text-ink-main">{from || 0}</span> -{' '}
                        <span className="font-semibold text-ink-main">{to || 0}</span> dari{' '}
                        <span className="font-bold text-ink-main">{total}</span> {itemLabel}
                    </>
                ) : currentPage && lastPage ? (
                    <>
                        Halaman <span className="font-semibold text-ink-main">{currentPage}</span> dari{' '}
                        <span className="font-bold text-ink-main">{lastPage}</span>
                    </>
                ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
                {links.map((link, idx) => (
                    <Link
                        key={idx}
                        href={link.url || '#'}
                        preserveScroll
                        preserveState
                        className={`inline-flex items-center justify-center min-h-[38px] min-w-[38px] px-3 rounded-xl text-xs font-medium transition-all ${
                            link.active
                                ? 'bg-brand-primary text-white font-bold shadow-xs'
                                : link.url
                                ? 'bg-white text-ink-main hover:bg-brand-light hover:text-brand-primary border border-line-subtle'
                                : 'text-slate-400 cursor-not-allowed border border-transparent'
                        }`}
                    >
                        {formatPaginationLabel(link.label)}
                    </Link>
                ))}
            </div>
        </div>
    );
}

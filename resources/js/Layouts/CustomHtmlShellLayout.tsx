import CommandPalette from '@/Components/CommandPalette';
import Dropdown from '@/Components/Dropdown';
import { PageProps } from '@/types';
import { can, canAny, hasRole } from '@/Utils/authorization';
import { sanitizeHtml } from '@/Utils/sanitizeHtml';
import { Link, usePage } from '@inertiajs/react';
import React, { PropsWithChildren, ReactNode, useEffect, useMemo, useState } from 'react';

interface CustomHtmlShellLayoutProps {
    header?: ReactNode;
}

export default function CustomHtmlShellLayout({
    header,
    children,
}: PropsWithChildren<CustomHtmlShellLayoutProps>) {
    const { auth, systemSettings, activeTemplate } = usePage<PageProps>().props;
    const user = auth?.user;

    const schoolName = systemSettings?.school_name || 'Habibie School';
    const schoolNpsn = systemSettings?.school_npsn || '10203040';
    const schoolLogoUrl = systemSettings?.school_logo_url || '';

    const [isPaletteOpen, setIsPaletteOpen] = useState(false);
    const [currentTime, setCurrentTime] = useState<string>('08:00');

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(
                `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
            );
        };
        updateClock();
        const timer = setInterval(updateClock, 30000);
        return () => clearInterval(timer);
    }, []);

    const currentDate = useMemo(() => {
        return new Intl.DateTimeFormat('id-ID', {
            weekday: 'short',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        }).format(new Date());
    }, []);

    const isStudent = hasRole(user, 'Siswa');
    const isParent = hasRole(user, 'Orang Tua');
    const isTeacher = hasRole(user, 'Guru');

    const navGroups = useMemo(() => {
        return [
            {
                key: 'portal',
                label: 'Portal',
                show: true,
                items: [
                    { label: 'Overview', href: route('dashboard'), show: true },
                    { label: 'Portal Wali', href: route('parent-portal.index'), show: can(user, 'parent_portal.access') || isParent },
                    { label: 'Jadwal KBM', href: route('schedules.index'), show: canAny(user, ['schedules.view', 'schedules.manage']) },
                ],
            },
            {
                key: 'crm',
                label: 'PPDB & CRM',
                show: canAny(user, ['admissions.view', 'admissions.manage']),
                items: [
                    { label: 'Calon Siswa', href: route('candidates.index'), show: true },
                    { label: 'Trial Class', href: route('trial-classes.index'), show: true },
                    { label: 'PPDB Online', href: route('admissions.index'), show: true },
                ],
            },
            {
                key: 'academic',
                label: 'Akademik & Siswa',
                show: canAny(user, ['academic.manage', 'students.view', 'students.manage', 'grades.manage']) || isStudent || isTeacher,
                items: [
                    { label: 'Buku Induk Siswa', href: route('students.index'), show: canAny(user, ['students.view', 'students.manage']) },
                    { label: 'Rombel & Kelas', href: route('academic.index'), show: can(user, 'academic.manage') },
                    { label: 'Presensi Siswa', href: route('student-attendances.index'), show: can(user, 'attendance.manage') },
                    { label: 'Buku Nilai', href: route('gradebook.index'), show: can(user, 'grades.manage') },
                    { label: 'E-Rapor', href: route('report-cards.index'), show: can(user, 'report_cards.generate') },
                ],
            },
            {
                key: 'finance',
                label: 'Keuangan',
                show: canAny(user, ['fees.manage', 'payments.view', 'payments.record']),
                items: [
                    { label: 'Tagihan SPP', href: route('billing.index'), show: true },
                    { label: 'Buku Kas', href: route('cash-book.index'), show: true },
                    { label: 'Payroll Gaji', href: route('payroll.index'), show: true },
                    { label: 'Laporan Keuangan', href: route('financial-reports.index'), show: true },
                ],
            },
            {
                key: 'system',
                label: 'SDM & Sistem',
                show: canAny(user, ['staff.view', 'staff.manage', 'settings.manage', 'roles.manage']),
                items: [
                    { label: 'Direktori GTK', href: route('employees.index'), show: canAny(user, ['staff.view', 'staff.manage']) },
                    { label: 'Presensi GTK', href: route('employee-attendances.index'), show: can(user, 'staff.attendance') },
                    { label: 'Pengaturan & Template', href: route('settings.index'), show: can(user, 'settings.manage') },
                    { label: 'Hak Akses', href: route('roles.index'), show: can(user, 'roles.manage') },
                ],
            },
        ]
            .filter((g) => g.show)
            .map((g) => ({ ...g, items: g.items.filter((i) => i.show) }))
            .filter((g) => g.items.length > 0);
    }, [user, isStudent, isParent, isTeacher]);

    const [activeGroupKey, setActiveGroupKey] = useState<string>(navGroups[0]?.key || 'portal');
    const activeGroup = navGroups.find((g) => g.key === activeGroupKey) || navGroups[0];

    const processedHtml = useMemo(() => {
        const raw =
            activeTemplate?.layout_html ||
            `<div class="min-h-screen flex flex-col">
                <header class="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between">
                    <div class="flex items-center gap-4">[slot:brand-logo][slot:main-nav]</div>
                    <div class="flex items-center gap-3">[slot:search-trigger][slot:user-menu]</div>
                </header>
                <div class="bg-slate-200 px-4 py-1.5 border-b border-slate-300">[slot:sub-nav]</div>
                <main class="flex-1 p-4">[slot:page-content]</main>
            </div>`;

        return raw
            .replace(/\{\{school_name\}\}/g, schoolName)
            .replace(/\{\{school_npsn\}\}/g, String(schoolNpsn))
            .replace(/\{\{school_logo_url\}\}/g, schoolLogoUrl)
            .replace(/\{\{current_date\}\}/g, currentDate)
            .replace(/\{\{current_time\}\}/g, currentTime)
            .replace(/\{\{user_name\}\}/g, user?.name || '')
            .replace(/\{\{user_email\}\}/g, user?.email || '');
    }, [activeTemplate?.layout_html, schoolName, schoolNpsn, schoolLogoUrl, currentDate, currentTime, user]);

    const renderSlot = (slotKey: string, idx: number) => {
        switch (slotKey) {
            case '[slot:brand-logo]':
                return (
                    <Link key={idx} href={route('dashboard')} className="inline-flex items-center gap-2 font-extrabold text-sm">
                        {schoolLogoUrl ? (
                            <img src={schoolLogoUrl} alt={schoolName} className="w-7 h-7 rounded object-contain bg-white p-0.5" />
                        ) : (
                            <span className="w-7 h-7 rounded bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                                {schoolName.charAt(0)}
                            </span>
                        )}
                        <span>{schoolName}</span>
                    </Link>
                );
            case '[slot:main-nav]':
                return (
                    <nav key={idx} className="inline-flex flex-wrap items-center gap-1.5">
                        {navGroups.map((g) => (
                            <button
                                key={g.key}
                                type="button"
                                onClick={() => setActiveGroupKey(g.key)}
                                className={`px-2.5 py-1 rounded text-xs font-bold transition ${
                                    activeGroup?.key === g.key
                                        ? 'bg-white/20 text-white shadow-2xs'
                                        : 'opacity-80 hover:opacity-100'
                                }`}
                            >
                                {g.label}
                            </button>
                        ))}
                    </nav>
                );
            case '[slot:sub-nav]':
                return (
                    <div key={idx} className="flex flex-wrap items-center gap-3 text-xs">
                        {activeGroup?.items.map((item, i) => (
                            <Link
                                key={i}
                                href={item.href}
                                className="font-semibold text-slate-700 hover:text-indigo-700 transition"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                );
            case '[slot:search-trigger]':
                return (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => setIsPaletteOpen(true)}
                        className="px-2.5 py-1 rounded bg-black/20 hover:bg-black/30 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                        <span>🔍 Cari</span>
                        <kbd className="text-[10px] opacity-75">Ctrl+K</kbd>
                    </button>
                );
            case '[slot:user-menu]':
                return (
                    <Dropdown key={idx}>
                        <Dropdown.Trigger>
                            <button
                                type="button"
                                className="px-2.5 py-1 rounded bg-black/20 hover:bg-black/30 text-xs font-bold inline-flex items-center gap-1.5"
                            >
                                <span>{user?.name}</span>
                                <span>▾</span>
                            </button>
                        </Dropdown.Trigger>
                        <Dropdown.Content width="48">
                            <Dropdown.Link href={route('profile.edit')}>Profil Pengguna</Dropdown.Link>
                            {can(user, 'settings.manage') && (
                                <Dropdown.Link href={route('settings.index', { tab: 'templates' })}>
                                    Kelola Template CMS
                                </Dropdown.Link>
                            )}
                            <Dropdown.Link method="post" href={route('logout')} as="button" className="text-rose-600">
                                Keluar (Log Out)
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                );
            case '[slot:page-header]':
                return <div key={idx}>{header}</div>;
            case '[slot:page-content]':
                return <div key={idx} className="w-full">{children}</div>;
            default:
                return null;
        }
    };

    const slotRegex = /(\[slot:(?:brand-logo|main-nav|sub-nav|search-trigger|user-menu|page-header|page-content)\])/g;
    const segments = processedHtml.split(slotRegex);

    return (
        <div className={`min-h-screen theme-${activeTemplate?.slug || 'custom'}`}>
            {segments.map((segment, idx) => {
                if (segment.startsWith('[slot:') && segment.endsWith(']')) {
                    return renderSlot(segment, idx);
                }
                if (!segment.trim()) {
                    return null;
                }
                return <div key={idx} className="contents" dangerouslySetInnerHTML={{ __html: sanitizeHtml(segment) }} />;
            })}

            <CommandPalette isOpen={isPaletteOpen} setIsOpen={setIsPaletteOpen} user={user} />
        </div>
    );
}

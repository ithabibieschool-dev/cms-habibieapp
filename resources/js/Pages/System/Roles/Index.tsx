import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps, PermissionGroup, RoleItem } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
import RoleCardsHeader from './Partials/RoleCardsHeader';
import RolePermissionMatrix from './Partials/RolePermissionMatrix';

interface Props extends PageProps {
    roles: RoleItem[];
    groupedPermissions: PermissionGroup[];
}

export default function RolesIndex({ auth, roles, groupedPermissions }: Props) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [selectedRoleId, setSelectedRoleId] = useState<number>(roles[0]?.id || 1);

    const activeRole = roles.find((r) => r.id === selectedRoleId) || roles[0];
    const isSuperadmin = activeRole?.name === 'Superadmin';

    const { data, setData, put, processing, isDirty, reset } = useForm<{
        permissions: string[];
    }>({
        permissions: activeRole?.permissions || [],
    });

    useEffect(() => {
        if (activeRole) {
            setData('permissions', activeRole.permissions);
        }
    }, [selectedRoleId]);

    const totalSystemPermissions = groupedPermissions.reduce(
        (acc, grp) => acc + grp.permissions.length,
        0
    );

    const togglePermission = (permName: string) => {
        if (isSuperadmin) return;

        if (data.permissions.includes(permName)) {
            setData(
                'permissions',
                data.permissions.filter((p) => p !== permName)
            );
        } else {
            setData('permissions', [...data.permissions, permName]);
        }
    };

    const selectAllInGroup = (group: PermissionGroup) => {
        if (isSuperadmin) return;

        const groupPermNames = group.permissions.map((p) => p.name);
        const newPerms = Array.from(new Set([...data.permissions, ...groupPermNames]));
        setData('permissions', newPerms);
    };

    const deselectAllInGroup = (group: PermissionGroup) => {
        if (isSuperadmin) return;

        const groupPermNames = new Set(group.permissions.map((p) => p.name));
        setData(
            'permissions',
            data.permissions.filter((p) => !groupPermNames.has(p))
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isSuperadmin) return;

        put(route('roles.update', activeRole.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                    />
                                </svg>
                            </span>
                            Manajemen Peran & Hak Akses
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Atur izin granular modul dan batasan fungsionalitas untuk setiap peran pengguna di sistem
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>
                            Total Izin Sistem: <strong className="text-slate-800">{totalSystemPermissions} Izin</strong>
                        </span>
                    </div>
                </div>
                )
            }
        >
            <Head title="Manajemen Peran & Hak Akses" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            🛡️ MANAJEMEN PERAN &amp; HAK AKSES (RBAC MATRIX)
                        </span>
                        <span className="text-[11px] font-bold text-slate-600">
                            Total Izin Sistem: <strong className="text-slate-900">{totalSystemPermissions} Izin</strong>
                        </span>
                    </div>
                )}
                {/* 1. Barisan Pemilih Peran */}
                <RoleCardsHeader
                    roles={roles}
                    selectedRoleId={selectedRoleId}
                    onSelectRole={(roleId) => setSelectedRoleId(roleId)}
                />

                {/* 2. Matriks Izin untuk Peran Terpilih */}
                <RolePermissionMatrix
                    activeRole={activeRole}
                    isSuperadmin={isSuperadmin}
                    groupedPermissions={groupedPermissions}
                    permissions={data.permissions}
                    totalSystemPermissions={totalSystemPermissions}
                    isDirty={isDirty}
                    processing={processing}
                    onTogglePermission={togglePermission}
                    onSelectAllInGroup={selectAllInGroup}
                    onDeselectAllInGroup={deselectAllInGroup}
                    onReset={() => reset()}
                    onSubmit={handleSubmit}
                />
            </div>
        </AuthenticatedLayout>
    );
}

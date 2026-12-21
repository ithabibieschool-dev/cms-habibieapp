import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { LinkableEmployeeOption, LinkableStudentOption, PageProps, PaginatedData, UserItem, UserStats } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import UserDeleteModal from './Partials/UserDeleteModal';
import UserFilterToolbar from './Partials/UserFilterToolbar';
import UserFormModal from './Partials/UserFormModal';
import UserResetPasswordModal from './Partials/UserResetPasswordModal';
import UserStatsCards from './Partials/UserStatsCards';
import UserTable from './Partials/UserTable';

interface Props extends PageProps {
    users: PaginatedData<UserItem>;
    stats: UserStats;
    roles: string[];
    linkableEmployees?: LinkableEmployeeOption[];
    linkableStudents?: LinkableStudentOption[];
    filters: {
        search?: string;
        role?: string;
    };
}

export default function UsersIndex({
    auth,
    users,
    stats,
    roles,
    linkableEmployees = [],
    linkableStudents = [],
    filters,
    flash,
}: Props) {
    const { activeTemplate } = usePage<PageProps>().props;
    const isFm27 = activeTemplate?.slug === 'fm27' || activeTemplate?.layout_shell === 'dual-topbar-widescreen';
    const [search, setSearch] = useState(filters.search || '');
    const [roleFilter, setRoleFilter] = useState(filters.role || '');

    // Modals state
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<UserItem | null>(null);

    const [showResetModal, setShowResetModal] = useState(false);
    const [resettingUser, setResettingUser] = useState<UserItem | null>(null);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletingUser, setDeletingUser] = useState<UserItem | null>(null);

    const handleFilter = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        router.get(
            route('users.index'),
            {
                search: search || undefined,
                role: roleFilter || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleResetFilter = () => {
        setSearch('');
        setRoleFilter('');
        router.get(route('users.index'), {}, { preserveState: true, replace: true });
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setShowModal(true);
    };

    const openEditModal = (u: UserItem) => {
        setEditingUser(u);
        setShowModal(true);
    };

    const openResetPasswordModal = (u: UserItem) => {
        setResettingUser(u);
        setShowResetModal(true);
    };

    const openDeleteModal = (u: UserItem) => {
        setDeletingUser(u);
        setShowDeleteModal(true);
    };

    return (
        <AuthenticatedLayout
            header={
                isFm27 ? undefined : (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-1">
                            <span>Otorisasi & Keamanan Sistem</span>
                        </div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900">
                            Manajemen Pengguna Sistem
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                            Kelola akun pengguna, penetapan peran akses (RBAC), reset kata sandi, dan status akun sekolah.
                        </p>
                    </div>
                </div>
                )
            }
        >
            <Head title="Manajemen Pengguna Sistem" />

            <div className={isFm27 ? 'flex-1 flex flex-col gap-2 min-h-0 h-full overflow-y-auto pr-0.5 select-none' : 'py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6'}>
                {isFm27 && (
                    <div className="fm-panel p-2 shrink-0 flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-blue-700 uppercase">
                            👤 MANAJEMEN PENGGUNA SISTEM (RBAC)
                        </span>
                    </div>
                )}
                {/* Flash Alert */}
                {flash?.success && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-sm font-medium">{flash.success}</span>
                        </div>
                    </div>
                )}

                {/* 1. Stat Cards */}
                <UserStatsCards stats={stats} />

                {/* 2. Filter & Pencarian */}
                <UserFilterToolbar
                    search={search}
                    roleFilter={roleFilter}
                    roles={roles}
                    onSearchChange={setSearch}
                    onRoleChange={setRoleFilter}
                    onFilter={handleFilter}
                    onResetFilter={handleResetFilter}
                    onOpenCreateModal={openCreateModal}
                />

                {/* 3. Tabel Daftar Pengguna */}
                <UserTable
                    users={users}
                    currentUserId={auth.user.id}
                    onOpenEditModal={openEditModal}
                    onOpenResetPasswordModal={openResetPasswordModal}
                    onOpenDeleteModal={openDeleteModal}
                />
            </div>

            {/* Modal Tambah / Edit Pengguna */}
            <UserFormModal
                show={showModal}
                editingUser={editingUser}
                roles={roles}
                linkableEmployees={linkableEmployees}
                linkableStudents={linkableStudents}
                onClose={() => setShowModal(false)}
            />

            {/* Modal Reset Password */}
            <UserResetPasswordModal
                show={showResetModal}
                user={resettingUser}
                onClose={() => setShowResetModal(false)}
            />

            {/* Modal Konfirmasi Hapus */}
            <UserDeleteModal
                show={showDeleteModal}
                user={deletingUser}
                onClose={() => setShowDeleteModal(false)}
            />
        </AuthenticatedLayout>
    );
}

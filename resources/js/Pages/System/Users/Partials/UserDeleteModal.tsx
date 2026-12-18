import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { UserItem } from '@/types';
import { router } from '@inertiajs/react';
import React from 'react';

interface Props {
    show: boolean;
    user: UserItem | null;
    onClose: () => void;
}

export default function UserDeleteModal({ show, user, onClose }: Props) {
    const handleDelete = () => {
        if (!user) return;
        router.delete(route('users.destroy', user.id), {
            onSuccess: () => onClose(),
        });
    };

    return (
        <Modal show={show} onClose={onClose} maxWidth="sm">
            <div className="p-6 space-y-4">
                <h3 className="text-base font-bold text-rose-900 border-b border-rose-100 pb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                    </svg>
                    Konfirmasi Hapus Pengguna
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                    Apakah Anda yakin ingin menghapus akun <strong className="text-slate-900">{user?.name}</strong> (
                    {user?.email})? Tindakan ini bersifat permanen dan akun tidak dapat dipulihkan kembali.
                </p>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    <SecondaryButton type="button" onClick={onClose} className="text-xs">
                        Batal
                    </SecondaryButton>
                    <DangerButton type="button" onClick={handleDelete} className="text-xs">
                        Ya, Hapus Pengguna
                    </DangerButton>
                </div>
            </div>
        </Modal>
    );
}

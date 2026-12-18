import { User } from '@/types';

/**
 * Memeriksa apakah user memiliki peran (role) tertentu.
 */
export function hasRole(user: User | null | undefined, roleName: string): boolean {
    if (!user || !user.roles) {
        return false;
    }

    if (Array.isArray(user.roles)) {
        return user.roles.some((r) => {
            if (typeof r === 'string') {
                return r.toLowerCase() === roleName.toLowerCase();
            }
            if (typeof r === 'object' && r !== null && 'name' in r) {
                return (r as { name: string }).name.toLowerCase() === roleName.toLowerCase();
            }
            return false;
        });
    }

    return false;
}

/**
 * Memeriksa apakah user memiliki hak akses / izin (permission) tertentu.
 * Peran 'Superadmin' otomatis diizinkan untuk semua permission.
 */
export function can(user: User | null | undefined, permissionName: string): boolean {
    if (!user) {
        return false;
    }

    // Superadmin bypass: Superadmin otomatis memiliki seluruh hak akses
    if (hasRole(user, 'Superadmin')) {
        return true;
    }

    if (!user.permissions || !Array.isArray(user.permissions)) {
        return false;
    }

    return user.permissions.includes(permissionName);
}

/**
 * Memeriksa apakah user memiliki salah satu dari daftar izin yang diberikan.
 */
export function canAny(user: User | null | undefined, permissionNames: string[]): boolean {
    if (!user) {
        return false;
    }

    if (hasRole(user, 'Superadmin')) {
        return true;
    }

    return permissionNames.some((perm) => can(user, perm));
}

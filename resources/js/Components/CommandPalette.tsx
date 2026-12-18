import React, { useEffect, useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import { can, canAny, hasRole } from '@/Utils/authorization';
import { User } from '@/types';

interface CommandItem {
    id: string;
    title: string;
    category: string;
    description: string;
    href: string;
    icon: string;
    shortcut?: string;
    permission?: (user: User) => boolean;
}

interface CommandPaletteProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    user: User;
}

export default function CommandPalette({ isOpen, setIsOpen, user }: CommandPaletteProps) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    const isStudent = hasRole(user, 'Siswa');
    const isParent = hasRole(user, 'Orang Tua');
    const isTeacher = hasRole(user, 'Guru');

    // Katalog aksi & navigasi cepat
    const allCommands: CommandItem[] = useMemo(() => [
        // Ruang Kerja
        {
            id: 'dashboard',
            title: 'Dashboard Utama',
            category: 'Ruang Kerja',
            description: 'Halaman ringkasan dan kendali utama',
            href: route('dashboard'),
            icon: '🏠',
        },
        {
            id: 'profile',
            title: 'Profil Pengguna & Akun',
            category: 'Ruang Kerja',
            description: 'Ubah informasi profil, kata sandi, dan foto',
            href: route('profile.edit'),
            icon: '👤',
        },

        // Pembelajaran & Akademik
        {
            id: 'gradebook',
            title: 'Buku Nilai (Gradebook)',
            category: 'Akademik & Pembelajaran',
            description: 'Input dan rekap nilai formatif & sumatif siswa',
            href: route('gradebook.index'),
            icon: '📝',
            permission: (u) => can(u, 'grades.manage') || isTeacher,
        },
        {
            id: 'attendance-student',
            title: 'Presensi Siswa Harian',
            category: 'Akademik & Pembelajaran',
            description: 'Catat kehadiran siswa di rombongan belajar',
            href: route('student-attendances.index'),
            icon: '📅',
            permission: (u) => can(u, 'attendance.manage') || isTeacher,
        },
        {
            id: 'learning-materials',
            title: 'Materi Pembelajaran Digital',
            category: 'Akademik & Pembelajaran',
            description: 'Bahan ajar, dokumen modul, dan video materi',
            href: route('learning-materials.index'),
            icon: '📚',
            permission: (u) => canAny(u, ['lms.materials.view', 'lms.materials.manage']) || isStudent || isTeacher,
        },
        {
            id: 'assignments',
            title: 'Tugas & Pekerjaan Rumah (PR)',
            category: 'Akademik & Pembelajaran',
            description: 'Manajemen tugas aktif, deadline, dan pengumpulan',
            href: route('assignments.index'),
            icon: '✍️',
            permission: (u) => canAny(u, ['lms.assignments.manage', 'lms.assignments.grade']) || isStudent || isTeacher,
        },
        {
            id: 'cbt-exams',
            title: 'Ujian Online Digital (CBT)',
            category: 'Akademik & Pembelajaran',
            description: 'Bank soal, ujian terjadwal, dan penilaian otomatis',
            href: route('cbt.index'),
            icon: '💻',
            permission: (u) => can(u, 'cbt.exams.manage') || isTeacher,
        },
        {
            id: 'academic-structure',
            title: 'Struktur Akademik & Rombel',
            category: 'Akademik & Pembelajaran',
            description: 'Tahun ajaran, semester, jenjang, dan pembagian kelas',
            href: route('academic.index'),
            icon: '🏫',
            permission: (u) => can(u, 'academic.manage'),
        },
        {
            id: 'curriculum',
            title: 'Mata Pelajaran & Kurikulum',
            category: 'Akademik & Pembelajaran',
            description: 'Daftar mata pelajaran dan struktur kurikulum',
            href: route('curriculum.index'),
            icon: '📑',
            permission: (u) => can(u, 'academic.manage'),
        },

        // Kesiswaan & Pelayanan
        {
            id: 'students',
            title: 'Buku Induk Siswa',
            category: 'Kesiswaan & Pelayanan',
            description: 'Data pokok murid, NISN, wali murid, dan riwayat siswa',
            href: route('students.index'),
            icon: '👥',
            permission: (u) => canAny(u, ['students.view', 'students.manage']),
        },
        {
            id: 're-registration',
            title: 'Daftar Ulang & Kenaikan Kelas',
            category: 'Kesiswaan & Pelayanan',
            description: 'Proses kenaikan kelas dan registrasi ulang murid',
            href: route('student-re-registrations.index'),
            icon: '🔄',
            permission: (u) => canAny(u, ['re_registration.view', 're_registration.manage']),
        },
        {
            id: 'admissions-pipeline',
            title: 'PPDB & Calon Siswa (Trial Class)',
            category: 'Kesiswaan & Pelayanan',
            description: 'Penerimaan peserta didik baru dan tahap observasi',
            href: route('trial-classes.index'),
            icon: '🎯',
            permission: (u) => canAny(u, ['admissions.view', 'admissions.manage']),
        },
        {
            id: 'counseling',
            title: 'Bimbingan Konseling & Mentoring',
            category: 'Kesiswaan & Pelayanan',
            description: 'Catatan bimbingan siswa, pendampingan, dan IEP',
            href: route('mentoring.index'),
            icon: '🤝',
            permission: (u) => canAny(u, ['counseling.manage', 'lms.mentoring.manage']) || isTeacher,
        },
        {
            id: 'parent-portal',
            title: 'Portal Orang Tua / Wali',
            category: 'Kesiswaan & Pelayanan',
            description: 'Pemantauan rapor anak, presensi, dan tagihan SPP',
            href: route('parent-portal.index'),
            icon: '👨‍👩‍👧',
            permission: (u) => can(u, 'parent_portal.access') || isParent,
        },

        // Tata Usaha, SDM & Sistem
        {
            id: 'billing',
            title: 'Keuangan & Tagihan SPP',
            category: 'Tata Usaha & Keuangan',
            description: 'Kuitansi pembayaran, pos tarif, dan tunggakan',
            href: route('billing.index'),
            icon: '💳',
            permission: (u) => canAny(u, ['fees.manage', 'payments.view', 'payments.record']),
        },
        {
            id: 'employees',
            title: 'Data Guru & Pegawai',
            category: 'Tata Usaha & Keuangan',
            description: 'Direktori pendidik, tenaga kependidikan, dan jabatan',
            href: route('employees.index'),
            icon: '💼',
            permission: (u) => canAny(u, ['staff.view', 'staff.manage']),
        },
        {
            id: 'employee-attendance',
            title: 'Presensi Guru & Karyawan',
            category: 'Tata Usaha & Keuangan',
            description: 'Rekap kehadiran pendidik dan staf sekolah',
            href: route('employee-attendances.index'),
            icon: '⏰',
            permission: (u) => canAny(u, ['staff.attendance', 'staff.manage']) || isTeacher,
        },
        {
            id: 'inventories',
            title: 'Sarana, Prasarana & Inventaris',
            category: 'Tata Usaha & Keuangan',
            description: 'Aset barang sekolah dan ketersediaan ruang kelas',
            href: route('inventories.index'),
            icon: '📦',
            permission: (u) => canAny(u, ['rooms.view', 'rooms.manage']),
        },
        {
            id: 'settings',
            title: 'Pengaturan CMS & Aplikasi',
            category: 'Tata Usaha & Keuangan',
            description: 'Konfigurasi sekolah, logo, jam masuk, dan fitur aktif',
            href: route('settings.index'),
            icon: '⚙️',
            permission: (u) => can(u, 'settings.manage'),
        },
        {
            id: 'backups',
            title: 'Cadangan Database (Backup SQL)',
            category: 'Tata Usaha & Keuangan',
            description: 'Pencadangan data dan proteksi pemulihan sistem',
            href: route('backups.index'),
            icon: '🛡️',
            permission: (u) => can(u, 'backups.manage'),
        },
    ], [user, isStudent, isParent, isTeacher]);

    // Filter daftar perintah sesuai hak akses dan query
    const filteredCommands = useMemo(() => {
        const allowed = allCommands.filter((cmd) => !cmd.permission || cmd.permission(user));
        if (!query.trim()) return allowed;

        const cleanQuery = query.toLowerCase().trim();
        return allowed.filter(
            (cmd) =>
                cmd.title.toLowerCase().includes(cleanQuery) ||
                cmd.description.toLowerCase().includes(cleanQuery) ||
                cmd.category.toLowerCase().includes(cleanQuery)
        );
    }, [allCommands, user, query]);

    // Shortcut Keyboard Global: Ctrl+K / Cmd+K
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsOpen(!isOpen);
            }
            if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, setIsOpen]);

    // Reset seleksi saat query berubah
    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    // Navigasi keyboard pada hasil pencarian
    const handleKeyNavigation = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((prev) => (prev + 1 < filteredCommands.length ? prev + 1 : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredCommands.length - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredCommands[selectedIndex]) {
                handleSelect(filteredCommands[selectedIndex].href);
            }
        }
    };

    const handleSelect = (href: string) => {
        setIsOpen(false);
        setQuery('');
        router.visit(href);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20">
            {/* Backdrop Blur Overlay */}
            <div
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
                onClick={() => setIsOpen(false)}
            />

            {/* Modal Dialog Box */}
            <div className="relative mx-auto max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 animate-fadeIn">
                {/* Search Header */}
                <div className="relative border-b border-line-subtle px-4 py-3 sm:px-5 flex items-center gap-3">
                    <svg className="w-5 h-5 text-brand-primary shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>

                    <input
                        type="text"
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyNavigation}
                        placeholder="Cari menu, aksi, atau fitur... (misal: Absen, SPP, Nilai)"
                        className="w-full border-0 bg-transparent p-0 text-sm sm:text-base text-ink-main placeholder:text-slate-400 focus:ring-0 focus:outline-hidden"
                    />

                    <span className="hidden sm:inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 border border-slate-200">
                        ESC
                    </span>
                </div>

                {/* Results List */}
                <div className="max-h-96 overflow-y-auto p-2">
                    {filteredCommands.length > 0 ? (
                        <div className="space-y-1">
                            {filteredCommands.map((cmd, idx) => {
                                const isSelected = idx === selectedIndex;
                                return (
                                    <button
                                        key={cmd.id}
                                        type="button"
                                        onClick={() => handleSelect(cmd.href)}
                                        onMouseEnter={() => setSelectedIndex(idx)}
                                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left transition min-h-[44px] ${
                                            isSelected
                                                ? 'bg-brand-light text-brand-primary'
                                                : 'text-slate-700 hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="text-xl shrink-0">{cmd.icon}</span>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-sm font-semibold truncate ${isSelected ? 'text-brand-primary' : 'text-ink-main'}`}>
                                                        {cmd.title}
                                                    </span>
                                                    <span className="rounded-md bg-white border border-line-subtle px-1.5 py-0.2 text-[10px] font-medium text-slate-500 shrink-0">
                                                        {cmd.category}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-ink-muted truncate">
                                                    {cmd.description}
                                                </p>
                                            </div>
                                        </div>

                                        <svg className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'translate-x-0.5 text-brand-primary' : 'text-slate-300'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                        </svg>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-10 text-center">
                            <span className="text-3xl">🔍</span>
                            <h4 className="mt-2 text-sm font-semibold text-ink-main">Tidak ada menu yang cocok</h4>
                            <p className="text-xs text-ink-muted mt-0.5">
                                Coba gunakan kata kunci lain seperti <em>Siswa</em>, <em>Absen</em>, atau <em>Nilai</em>.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer Guide */}
                <div className="border-t border-line-subtle bg-slate-50/70 px-4 py-2 text-[11px] text-ink-muted flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span><kbd className="font-semibold text-slate-700">↑↓</kbd> Navigasi</span>
                        <span><kbd className="font-semibold text-slate-700">Enter</kbd> Buka</span>
                        <span><kbd className="font-semibold text-slate-700">Esc</kbd> Tutup</span>
                    </div>
                    <span className="text-slate-400">Pencarian Pintar Sekolah</span>
                </div>
            </div>
        </div>
    );
}


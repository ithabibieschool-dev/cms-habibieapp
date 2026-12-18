import { ParentPortalOverview, Student, StudentPaymentItem } from '@/types';

export interface ParentPortalProps {
    availableStudents: Student[];
    activeStudentId: number | null;
    overview: ParentPortalOverview | null;
}

export function terbilang(n: number): string {
    const bilangan = [
        '',
        'Satu',
        'Dua',
        'Tiga',
        'Empat',
        'Lima',
        'Enam',
        'Tujuh',
        'Delapan',
        'Sembilan',
        'Sepuluh',
        'Sebelas',
    ];
    let num = Math.floor(Math.abs(n));
    if (num === 0) return '';
    if (num < 12) return bilangan[num];
    if (num < 20) return (terbilang(num - 10) + ' Belas').trim();
    if (num < 100) return (terbilang(Math.floor(num / 10)) + ' Puluh ' + terbilang(num % 10)).trim();
    if (num < 200) return ('Seratus ' + terbilang(num - 100)).trim();
    if (num < 1000) return (terbilang(Math.floor(num / 100)) + ' Ratus ' + terbilang(num % 100)).trim();
    if (num < 2000) return ('Seribu ' + terbilang(num - 1000)).trim();
    if (num < 1000000) return (terbilang(Math.floor(num / 1000)) + ' Ribu ' + terbilang(num % 1000)).trim();
    if (num < 1000000000) return (terbilang(Math.floor(num / 1000000)) + ' Juta ' + terbilang(num % 1000000)).trim();
    if (num < 1000000000000) return (terbilang(Math.floor(num / 1000000000)) + ' Miliar ' + terbilang(num % 1000000000)).trim();
    return '';
}

export function toWords(n: number): string {
    if (!n || n === 0) return 'Nol Rupiah';
    return terbilang(n).trim() + ' Rupiah';
}

export function formatRupiah(val: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(val);
}

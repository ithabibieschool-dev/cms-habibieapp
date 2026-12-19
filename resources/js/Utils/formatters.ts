/**
 * Modul Utilitas Pemformatan Terpusat (Currency, Tanggal & Terbilang Bahasa Indonesia)
 * Digunakan di seluruh halaman Keuangan, Admisi/Trial Class, Akademik, dan Cetak Dokumen.
 */

const idrFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
});

/**
 * Memformat angka atau string numerik menjadi format mata uang Rupiah (contoh: "Rp 1.500.000").
 *
 * @param amount Nominal uang dalam bentuk number, string, null, atau undefined
 * @returns String berformat Rupiah Indonesia
 */
export function formatCurrency(amount: number | string | null | undefined): string {
    if (amount === null || amount === undefined || amount === '') {
        return idrFormatter.format(0);
    }

    const numericValue = typeof amount === 'string' ? Number(amount) : amount;
    if (Number.isNaN(numericValue)) {
        return idrFormatter.format(0);
    }

    return idrFormatter.format(numericValue);
}

/**
 * Menggabungkan alamat jalan dengan wilayah administratif Indonesia (dusun, kelurahan, kecamatan, kab/kota, propinsi, kode pos).
 */
export function formatFullAddress(data: {
    address?: string | null;
    hamlet?: string | null;
    village_name?: string | null;
    district_name?: string | null;
    regency_name?: string | null;
    province_name?: string | null;
    postal_code?: string | null;
}): string {
    const parts = [
        data.address,
        data.hamlet ? `Dusun/Lingk. ${data.hamlet}` : null,
        data.village_name ? `Kel./Desa ${data.village_name}` : null,
        data.district_name ? `Kec. ${data.district_name}` : null,
        data.regency_name,
        data.province_name,
    ].filter((part): part is string => Boolean(part && part.trim()));

    const joined = parts.join(', ');
    if (!joined) {
        return data.postal_code ? `Kode Pos ${data.postal_code}` : '';
    }

    return data.postal_code ? `${joined} (${data.postal_code})` : joined;
}

/**
 * Memformat string tanggal ISO atau objek Date menjadi format tanggal Bahasa Indonesia.
 *
 * @param dateStr String tanggal (YYYY-MM-DD / ISO) atau objek Date
 * @param options Opsi kustom Intl.DateTimeFormatOptions (default: day numeric, month short, year numeric)
 * @returns String tanggal terformat atau '-' jika kosong/tidak valid
 */
export function formatDate(
    dateStr: string | Date | null | undefined,
    options?: Intl.DateTimeFormatOptions,
): string {
    if (!dateStr) {
        return '-';
    }

    const date = dateStr instanceof Date ? dateStr : new Date(dateStr);
    if (Number.isNaN(date.getTime())) {
        return typeof dateStr === 'string' ? dateStr : '-';
    }

    const defaultOptions: Intl.DateTimeFormatOptions = {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    };

    return date.toLocaleDateString('id-ID', options ?? defaultOptions);
}

/**
 * Mengonversi angka bulat menjadi teks terbilang Bahasa Indonesia
 * untuk kuitansi pembayaran resmi, faktur tagihan, dan surat penawaran biaya (Offering Letter).
 *
 * @param n Angka nominal yang akan dikonversi
 * @returns Teks terbilang dalam Bahasa Indonesia (contoh: "Satu Juta Lima Ratus Ribu")
 */
export function terbilang(n: number): string {
    const num = Math.floor(Math.abs(n));
    if (Number.isNaN(num) || num === 0) {
        return 'Nol';
    }

    const satuan = [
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

    const convert = (val: number): string => {
        if (val < 12) {
            return satuan[val];
        }
        if (val < 20) {
            return `${convert(val - 10)} Belas`.trim();
        }
        if (val < 100) {
            const puluh = Math.floor(val / 10);
            const sisa = val % 10;
            return `${convert(puluh)} Puluh ${convert(sisa)}`.trim();
        }
        if (val < 200) {
            return `Seratus ${convert(val - 100)}`.trim();
        }
        if (val < 1000) {
            const ratus = Math.floor(val / 100);
            const sisa = val % 100;
            return `${convert(ratus)} Ratus ${convert(sisa)}`.trim();
        }
        if (val < 2000) {
            return `Seribu ${convert(val - 1000)}`.trim();
        }
        if (val < 1_000_000) {
            const ribu = Math.floor(val / 1000);
            const sisa = val % 1000;
            return `${convert(ribu)} Ribu ${convert(sisa)}`.trim();
        }
        if (val < 1_000_000_000) {
            const juta = Math.floor(val / 1_000_000);
            const sisa = val % 1_000_000;
            return `${convert(juta)} Juta ${convert(sisa)}`.trim();
        }
        if (val < 1_000_000_000_000) {
            const miliar = Math.floor(val / 1_000_000_000);
            const sisa = val % 1_000_000_000;
            return `${convert(miliar)} Miliar ${convert(sisa)}`.trim();
        }
        const triliun = Math.floor(val / 1_000_000_000_000);
        const sisa = val % 1_000_000_000_000;
        return `${convert(triliun)} Triliun ${convert(sisa)}`.trim();
    };

    const result = convert(num).replace(/\s+/g, ' ').trim();
    return n < 0 ? `Minus ${result}` : result;
}

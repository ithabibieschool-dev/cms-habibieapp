# Project Rules (Laravel + React + Tailwind)

Aturan wajib yang harus selalu dipatuhi setiap kali membaca, memperbaiki, atau menambah kode di proyek ini:

## 1. KEAMANAN & VALIDASI
- Semua input HTTP wajib divalidasi menggunakan Laravel `FormRequest`.
- Semua operasi ubah/hapus data wajib memakai Laravel `Policy` (`$this->authorize()`).
- Semua Model wajib mendefinisikan `$fillable` secara eksplisit (dilarang memakai `$guarded = []`).
- Dilarang memakai `dangerouslySetInnerHTML` di React atau `{!! !!}` di Blade tanpa sanitasi backend.

## 2. DATABASE & PERFORMA
- Wajib gunakan eager loading (`with()`) untuk mencegah N+1 query.
- Semua operasi tulis yang melibatkan lebih dari 1 tabel wajib dibungkus dalam `DB::transaction()`.
- Dilarang mengubah atau menghapus kolom pada file migration lama yang sudah berjalan; buat file migration baru jika ada perubahan skema.
- Komponen halaman React wajib mendukung code splitting / lazy loading.

## 3. KUALITAS KODE & ANTI-REGRESI
- Sebelum mengubah file apa pun, pahami alur relasi dan dampaknya terhadap modul lain.
- Jangan mengubah tampilan/UI yang sudah berjalan kecuali diminta atau diperlukan untuk perbaikan bug.
- Setiap selesai memperbaiki bug atau fitur, jalankan `php artisan test` (atau buatkan Pest Feature Test-nya jika belum ada) untuk memastikan tidak ada fitur lama yang rusak.

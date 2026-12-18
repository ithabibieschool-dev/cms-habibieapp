<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrialObservationAspect extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_branch_id',
        'section',
        'title',
        'code',
        'type',
        'options',
        'has_environment_matrix',
        'default_score',
        'order_index',
        'is_active',
    ];

    protected $casts = [
        'options' => 'array',
        'has_environment_matrix' => 'boolean',
        'default_score' => 'integer',
        'order_index' => 'integer',
        'is_active' => 'boolean',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Seed atau kembalikan aspek-aspek default jika tabel masih kosong.
     *
     * @return \Illuminate\Database\Eloquent\Collection<int, static>
     */
    public static function getOrSeedDefaultAspects(?int $branchId = null)
    {
        $query = static::where('is_active', true)->orderBy('order_index');
        if ($branchId) {
            $query->where(function ($q) use ($branchId) {
                $q->whereNull('school_branch_id')->orWhere('school_branch_id', $branchId);
            });
        }

        $aspects = $query->get();

        if ($aspects->isEmpty()) {
            static::seedHabibieDefaultAspects($branchId);
            return static::where('is_active', true)->orderBy('order_index')->get();
        }

        return $aspects;
    }

    /**
     * Buat 11 aspek default berdasarkan lembar observasi Habibie School.
     */
    public static function seedHabibieDefaultAspects(?int $branchId = null): void
    {
        $defaults = [
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Atensi / Fokus / Perhatian',
                'code' => 'atensi_fokus',
                'type' => 'option_and_matrix',
                'options' => ['Fokus baik & terarah', 'Cukup fokus', 'Mudah teralihkan / buyar'],
                'has_environment_matrix' => true,
                'default_score' => 4,
                'order_index' => 1,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Kepedulian anak terhadap lingkungan / cenderung bersikap cuek',
                'code' => 'kepedulian_lingkungan',
                'type' => 'option_and_matrix',
                'options' => ['Peduli & peka terhadap lingkungan', 'Cenderung bersikap cuek / pasif'],
                'has_environment_matrix' => true,
                'default_score' => 4,
                'order_index' => 2,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Berperilaku terarah / mondar-mandir lari, lompat, berputar-putar',
                'code' => 'perilaku_terarah',
                'type' => 'option_and_matrix',
                'options' => ['Berperilaku terarah & tenang', 'Mondar-mandir lari / lompat / berputar-putar'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 3,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Bersikap baik / Tantrum',
                'code' => 'sikap_baik_tantrum',
                'type' => 'option_and_matrix',
                'options' => ['Bersikap baik & kooperatif', 'Tantrum / menolak instruksi'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 4,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Anak tetap tenang / mudah teralihkan saat melihat aktivitas/benda sekitar',
                'code' => 'ketenangan',
                'type' => 'option_and_matrix',
                'options' => ['Anak tetap tenang & fokus', 'Mudah teralihkan saat melihat aktivitas / benda sekitar'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 5,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Kontak mata sudah bagus / belum',
                'code' => 'kontak_mata',
                'type' => 'option_and_matrix',
                'options' => ['Kontak mata sudah bagus & fokus', 'Kontak mata belum konsisten / menghindar'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 6,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Respon saat dipanggil menoleh / tidak merespon',
                'code' => 'respon_dipanggil',
                'type' => 'option_and_matrix',
                'options' => ['Menoleh & langsung merespon', 'Lambat merespon', 'Tidak merespon'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 7,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Interaksi sosial dengan teman sebaya cepat berinteraksi / masih main sendiri',
                'code' => 'interaksi_sosial',
                'type' => 'option_and_matrix',
                'options' => ['Cepat berinteraksi & ramah', 'Masih bermain sendiri / pemalu'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 8,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Komunikasi lancar / belum lancar',
                'code' => 'komunikasi_lancar',
                'type' => 'option_and_matrix',
                'options' => ['Komunikasi lancar & aktif', 'Komunikasi belum lancar / terbata'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 9,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Kejelasan bahasa yang digunakan saat komunikasi sudah bagus / masih menggunakan bahasa tubuh',
                'code' => 'kejelasan_bahasa',
                'type' => 'option_and_matrix',
                'options' => ['Bahasa verbal sudah jelas & baik', 'Masih dominan menggunakan bahasa tubuh / gestur'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 10,
            ],
            [
                'section' => 'perilaku_perkembangan',
                'title' => 'Sudah bisa menjawab pertanyaan yang diberi / masih mengulang / tidak merespon',
                'code' => 'kemampuan_menjawab',
                'type' => 'option_and_matrix',
                'options' => ['Sudah bisa menjawab pertanyaan dengan tepat', 'Masih mengulang pertanyaan (ekolalia)', 'Tidak merespon'],
                'has_environment_matrix' => true,
                'default_score' => 5,
                'order_index' => 11,
            ],
        ];

        foreach ($defaults as $item) {
            static::create([
                'school_branch_id' => $branchId,
                'section' => $item['section'],
                'title' => $item['title'],
                'code' => $item['code'],
                'type' => $item['type'],
                'options' => $item['options'],
                'has_environment_matrix' => $item['has_environment_matrix'],
                'default_score' => $item['default_score'],
                'order_index' => $item['order_index'],
                'is_active' => true,
            ]);
        }
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Kategori Kurikulum (contoh: Wajib, Lifeskill) di antara Kurikulum dan Kategori Mapel.
 */
class CurriculumCategory extends Model
{
    use HasFactory;

    protected $table = 'curriculum_categories';

    protected $fillable = [
        'curriculum_id',
        'code',
        'name',
        'description',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'curriculum_id' => 'integer',
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function curriculum(): BelongsTo
    {
        return $this->belongsTo(Curriculum::class);
    }

    public function subjectCategories(): HasMany
    {
        return $this->hasMany(SubjectCategory::class, 'curriculum_category_id')->orderBy('order');
    }
}

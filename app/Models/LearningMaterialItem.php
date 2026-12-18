<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningMaterialItem extends Model
{
    use HasFactory;

    protected $table = 'learning_material_items';

    protected $fillable = [
        'learning_material_id',
        'material_difficulty_level_id',
        'title',
        'description',
        'type',
        'file_path',
        'file_name',
        'file_type',
        'file_size',
        'external_url',
        'content',
        'order',
        'requires_previous_level',
        'is_published',
    ];

    protected function casts(): array
    {
        return [
            'learning_material_id' => 'integer',
            'material_difficulty_level_id' => 'integer',
            'file_size' => 'integer',
            'order' => 'integer',
            'requires_previous_level' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    /**
     * Get the parent learning material (chapter/topic).
     */
    public function material(): BelongsTo
    {
        return $this->belongsTo(LearningMaterial::class, 'learning_material_id');
    }

    /**
     * Get the difficulty level assigned to this item.
     */
    public function difficultyLevel(): BelongsTo
    {
        return $this->belongsTo(MaterialDifficultyLevel::class, 'material_difficulty_level_id');
    }
}


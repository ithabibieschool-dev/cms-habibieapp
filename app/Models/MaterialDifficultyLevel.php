<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MaterialDifficultyLevel extends Model
{
    use HasFactory;

    protected $table = 'material_difficulty_levels';

    protected $fillable = [
        'school_branch_id',
        'name',
        'code',
        'rank_order',
        'color_badge',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'school_branch_id' => 'integer',
            'rank_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the branch that owns this difficulty level.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Get material items under this difficulty level.
     */
    public function items(): HasMany
    {
        return $this->hasMany(LearningMaterialItem::class, 'material_difficulty_level_id');
    }

    /**
     * Scope query to a specific branch.
     */
    public function scopeByBranch($query, $branchId)
    {
        return $query->where('school_branch_id', $branchId);
    }
}


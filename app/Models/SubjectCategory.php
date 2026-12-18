<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubjectCategory extends Model
{
    use HasFactory;

    protected $table = 'subject_categories';

    protected $fillable = [
        'school_branch_id',
        'grade_level_id',
        'curriculum_category_id',
        'code',
        'name',
        'description',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'school_branch_id' => 'integer',
            'grade_level_id' => 'integer',
            'curriculum_category_id' => 'integer',
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the branch that owns this subject category.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Get the grade level (optional) linked to this category.
     */
    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class, 'grade_level_id');
    }

    /**
     * Get the curriculum category (e.g. Wajib, Lifeskill) that owns this subject category.
     */
    public function curriculumCategory(): BelongsTo
    {
        return $this->belongsTo(CurriculumCategory::class, 'curriculum_category_id');
    }

    /**
     * Get the subjects in this category.
     */
    public function subjects(): HasMany
    {
        return $this->hasMany(Subject::class, 'subject_category_id');
    }

    /**
     * Scope query to a specific branch.
     */
    public function scopeByBranch($query, $branchId)
    {
        return $query->where('school_branch_id', $branchId);
    }
}


<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Subject extends Model
{
    use HasFactory;

    protected $table = 'subjects';

    protected $fillable = [
        'school_branch_id',
        'subject_category_id',
        'curriculum_id',
        'code',
        'name',
        'type',
        'hours_per_week',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'school_branch_id' => 'integer',
            'subject_category_id' => 'integer',
            'hours_per_week' => 'integer',
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the school branch that owns this subject.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Get the category that this subject belongs to.
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(SubjectCategory::class, 'subject_category_id');
    }

    /**
     * Scope query to a specific branch.
     */
    public function scopeByBranch($query, $branchId)
    {
        return $query->where('school_branch_id', $branchId);
    }

    /**
     * Scope query to a specific category.
     */
    public function scopeByCategory($query, $categoryId)
    {
        return $query->where('subject_category_id', $categoryId);
    }

    /**
     * Get the curriculum that this subject belongs to.
     */
    public function curriculum(): BelongsTo
    {
        return $this->belongsTo(Curriculum::class);
    }

    /**
     * Get the grade levels where this subject is taught.
     */
    public function gradeLevels(): BelongsToMany
    {
        return $this->belongsToMany(GradeLevel::class, 'subject_grade_levels')
            ->withPivot('hours_per_week')
            ->withTimestamps();
    }

    /**
     * Get the teachers assigned to teach this subject.
     */
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Employee::class, 'employee_subjects')
            ->withTimestamps();
    }

    /**
     * Get learning materials for this subject.
     */
    public function learningMaterials(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(LearningMaterial::class);
    }

    /**
     * Get topics / strands under this subject.
     */
    public function topics(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(SubjectTopic::class)->orderBy('order');
    }

    /**
     * Get assignments for this subject.
     */
    public function assignments(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Assignment::class);
    }

    /**
     * Get self-paced learning courses for this subject.
     */
    public function courses(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(LearningCourse::class);
    }
}

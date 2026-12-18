<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GradeLevel extends Model
{
    use HasFactory;

    protected $table = 'grade_levels';

    protected $fillable = [
        'school_branch_id',
        'name',
        'level_number',
    ];

    protected function casts(): array
    {
        return [
            'school_branch_id' => 'integer',
            'level_number' => 'integer',
        ];
    }

    /**
     * Get the school branch that owns this grade level.
     */
    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    /**
     * Alias untuk branch() agar kompatibel dengan pemanggilan schoolBranch.
     */
    public function schoolBranch(): BelongsTo
    {
        return $this->branch();
    }

    /**
     * Get the subject categories under this grade level.
     */
    public function subjectCategories(): HasMany
    {
        return $this->hasMany(SubjectCategory::class);
    }

    /**
     * Get the subject topics defined for this grade level.
     */
    public function topics(): HasMany
    {
        return $this->hasMany(SubjectTopic::class);
    }

    /**
     * Get the teachers capable of teaching in this grade level.
     */
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(Employee::class, 'employee_grade_levels')
            ->withTimestamps();
    }

    /**
     * Scope query to a specific branch.
     */
    public function scopeByBranch($query, $branchId)
    {
        return $query->where('school_branch_id', $branchId);
    }

    /**
     * Get the school classes belonging to this grade level.
     */
    public function schoolClasses(): HasMany
    {
        return $this->hasMany(SchoolClass::class);
    }
}

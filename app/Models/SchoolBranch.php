<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolBranch extends Model
{
    use HasFactory;

    protected $table = 'school_branches';

    protected $fillable = [
        'name',
        'code',
        'type',
        'curriculum_mode',
        'address',
        'phone',
        'email',
        'head_name',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    /**
     * School classes belonging to this branch.
     */
    public function schoolClasses(): HasMany
    {
        return $this->hasMany(SchoolClass::class, 'school_branch_id');
    }

    /**
     * Students enrolled in this branch.
     */
    public function students(): HasMany
    {
        return $this->hasMany(Student::class, 'school_branch_id');
    }

    /**
     * Rooms and facilities located in this branch.
     */
    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class, 'school_branch_id');
    }

    /**
     * Grade levels belonging to this branch.
     */
    public function gradeLevels(): HasMany
    {
        return $this->hasMany(GradeLevel::class, 'school_branch_id');
    }

    /**
     * Subject categories belonging to this branch.
     */
    public function subjectCategories(): HasMany
    {
        return $this->hasMany(SubjectCategory::class, 'school_branch_id');
    }

    /**
     * Subjects belonging to this branch.
     */
    public function subjects(): HasMany
    {
        return $this->hasMany(Subject::class, 'school_branch_id');
    }

    /**
     * Material difficulty levels belonging to this branch.
     */
    public function materialDifficultyLevels(): HasMany
    {
        return $this->hasMany(MaterialDifficultyLevel::class, 'school_branch_id');
    }

    /**
     * Employees assigned to this branch.
     */
    public function employees(): BelongsToMany
    {
        return $this->belongsToMany(Employee::class, 'branch_employee', 'school_branch_id', 'employee_id')
            ->withPivot(['is_primary', 'role_in_branch'])
            ->withTimestamps();
    }

    /**
     * Scope a query to only include active branches.
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope a query to find the main headquarters (pusat).
     */
    public function scopePusat(Builder $query): Builder
    {
        return $query->where('type', 'pusat');
    }

    /**
     * Check if this branch is the central headquarters.
     */
    public function isPusat(): bool
    {
        return $this->type === 'pusat';
    }

    /**
     * Check if this branch is a tutoring / course center.
     */
    public function isTempatLes(): bool
    {
        return $this->type === 'tempat_les';
    }
}


<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LearningMaterial extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_branch_id',
        'subject_id',
        'school_class_id',
        'grade_level_id',
        'uploaded_by',
        'academic_year_id',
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
        'is_published',
    ];

    protected $casts = [
        'school_branch_id' => 'integer',
        'order' => 'integer',
        'file_size' => 'integer',
        'is_published' => 'boolean',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(SchoolBranch::class, 'school_branch_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(LearningMaterialItem::class, 'learning_material_id')->orderBy('order');
    }

    public function scopeByBranch($query, $branchId)
    {
        return $query->where('school_branch_id', $branchId);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }
}

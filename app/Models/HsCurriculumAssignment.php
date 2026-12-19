<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HsCurriculumAssignment extends Model
{
    use HasFactory;

    protected $table = 'hs_curriculum_assignments';

    protected $fillable = [
        'academic_year_id',
        'student_id',
        'school_class_id',
        'curriculum_id',
        'curriculum_category_id',
        'subject_category_id',
        'subject_id',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'academic_year_id' => 'integer',
            'student_id' => 'integer',
            'school_class_id' => 'integer',
            'curriculum_id' => 'integer',
            'curriculum_category_id' => 'integer',
            'subject_category_id' => 'integer',
            'subject_id' => 'integer',
            'created_by' => 'integer',
            'updated_by' => 'integer',
        ];
    }

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function curriculum(): BelongsTo
    {
        return $this->belongsTo(Curriculum::class);
    }

    public function curriculumCategory(): BelongsTo
    {
        return $this->belongsTo(CurriculumCategory::class);
    }

    public function subjectCategory(): BelongsTo
    {
        return $this->belongsTo(SubjectCategory::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function topics(): BelongsToMany
    {
        return $this->belongsToMany(
            SubjectTopic::class,
            'hs_curriculum_assignment_topics',
            'hs_curriculum_assignment_id',
            'subject_topic_id'
        )
            ->withPivot('order')
            ->withTimestamps()
            ->orderByPivot('order');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    public function actionModules(): HasMany
    {
        return $this->hasMany(HsActionModule::class, 'hs_curriculum_assignment_id');
    }
}

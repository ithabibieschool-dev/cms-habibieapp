<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class HsClassCurriculumDefault extends Model
{
    use HasFactory;

    protected $table = 'hs_class_curriculum_defaults';

    protected $fillable = [
        'academic_year_id',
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
            'hs_class_curriculum_default_topics',
            'hs_class_curriculum_default_id',
            'subject_topic_id'
        )
            ->withPivot('order')
            ->withTimestamps()
            ->orderByPivot('order');
    }
}

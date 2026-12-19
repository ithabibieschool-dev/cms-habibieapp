<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HsActionModule extends Model
{
    use HasFactory;

    protected $table = 'hs_action_modules';

    protected $fillable = [
        'hs_curriculum_assignment_id',
        'subject_topic_id',
        'subject_topic_module_id',
        'status',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'hs_curriculum_assignment_id' => 'integer',
            'subject_topic_id' => 'integer',
            'subject_topic_module_id' => 'integer',
            'created_by' => 'integer',
            'updated_by' => 'integer',
        ];
    }

    public function assignment(): BelongsTo
    {
        return $this->belongsTo(HsCurriculumAssignment::class, 'hs_curriculum_assignment_id');
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }

    public function module(): BelongsTo
    {
        return $this->belongsTo(SubjectTopicModule::class, 'subject_topic_module_id');
    }
}

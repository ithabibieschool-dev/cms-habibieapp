<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningLkpd extends Model
{
    use HasFactory;

    protected $table = 'learning_lkpds';

    protected $fillable = [
        'employee_id',
        'user_id',
        'subject_id',
        'subject_topic_id',
        'subject_topic_module_id',
        'teaching_schedule_id',
        'lesson_date',
        'title',
        'description',
        'file_path',
        'file_name',
        'file_mime',
        'file_size',
        'print_count',
        'last_printed_at',
    ];

    protected function casts(): array
    {
        return [
            'employee_id' => 'integer',
            'user_id' => 'integer',
            'subject_id' => 'integer',
            'subject_topic_id' => 'integer',
            'subject_topic_module_id' => 'integer',
            'teaching_schedule_id' => 'integer',
            'lesson_date' => 'date:Y-m-d',
            'file_size' => 'integer',
            'print_count' => 'integer',
            'last_printed_at' => 'datetime',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }

    public function module(): BelongsTo
    {
        return $this->belongsTo(SubjectTopicModule::class, 'subject_topic_module_id');
    }

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class, 'teaching_schedule_id');
    }
}

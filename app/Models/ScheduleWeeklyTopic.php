<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScheduleWeeklyTopic extends Model
{
    use HasFactory;

    protected $table = 'schedule_weekly_topics';

    protected $fillable = [
        'teaching_schedule_id',
        'week_start_date',
        'subject_topic_id',
        'topic',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'teaching_schedule_id' => 'integer',
            'week_start_date' => 'date:Y-m-d',
            'subject_topic_id' => 'integer',
            'created_by' => 'integer',
        ];
    }

    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class, 'teaching_schedule_id');
    }

    public function subjectTopic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

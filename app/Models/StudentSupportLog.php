<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentSupportLog extends Model
{
    protected $fillable = [
        'student_id',
        'support_teacher_id',
        'observed_at',
        'focus_area',
        'observation_notes',
        'follow_up_plan',
        'mood_score',
        'shared_with_parent',
    ];

    protected function casts(): array
    {
        return [
            'observed_at' => 'date:Y-m-d',
            'shared_with_parent' => 'boolean',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function supportTeacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'support_teacher_id');
    }
}

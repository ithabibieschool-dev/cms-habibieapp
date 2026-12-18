<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentFuturePlan extends Model
{
    protected $fillable = [
        'student_id',
        'user_id',
        'career_goal',
        'interests_talents',
        'skill_targets',
        'short_term_action',
        'self_reflection',
        'status',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

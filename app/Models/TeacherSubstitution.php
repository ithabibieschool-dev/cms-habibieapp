<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherSubstitution extends Model
{
    protected $fillable = [
        'absent_teacher_id', 'substitute_teacher_id', 'school_class_id', 'subject_id',
        'substitute_date', 'time_slot', 'reason', 'status', 'assigned_by',
    ];

    protected function casts(): array
    {
        return ['substitute_date' => 'date:Y-m-d'];
    }

    public function absentTeacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'absent_teacher_id');
    }

    public function substituteTeacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'substitute_teacher_id');
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }
}

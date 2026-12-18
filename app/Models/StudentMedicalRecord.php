<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentMedicalRecord extends Model
{
    protected $fillable = [
        'student_id', 'record_date', 'record_type', 'title', 'symptoms_or_notes', 'treatment', 'recorded_by',
    ];

    protected function casts(): array
    {
        return ['record_date' => 'date:Y-m-d'];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}

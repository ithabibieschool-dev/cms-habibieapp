<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Schedule extends Model
{
    use HasFactory;

    protected $table = 'teaching_schedules';

    protected $fillable = [
        'academic_year_id',
        'school_class_id',
        'subject_id',
        'employee_id',
        'day_of_week',
        'start_time',
        'end_time',
        'room_id',
        'room',
        'topic',
        'notes',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'room_id' => 'integer',
    ];

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'school_class_id');
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'employee_id');
    }

    public function roomDetail(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_id');
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'room_id');
    }

    public function weeklyTopics(): HasMany
    {
        return $this->hasMany(ScheduleWeeklyTopic::class, 'teaching_schedule_id')->orderBy('week_start_date');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeForClass(Builder $query, int $classId): Builder
    {
        return $query->where('school_class_id', $classId);
    }

    public function scopeForTeacher(Builder $query, int $employeeId): Builder
    {
        return $query->where('employee_id', $employeeId);
    }

    public function scopeForDay(Builder $query, string $day): Builder
    {
        return $query->where('day_of_week', $day);
    }
}

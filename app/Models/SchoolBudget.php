<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolBudget extends Model
{
    use HasFactory;

    protected $table = 'school_budgets';

    protected $fillable = [
        'academic_year_id',
        'expense_category_id',
        'title',
        'allocated_amount',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'allocated_amount' => 'float',
    ];

    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    public function expenseCategory(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}


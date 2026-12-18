<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BudgetPlan extends Model
{
    use HasFactory;

    protected $table = 'budget_plans';

    protected $fillable = [
        'academic_year_id',
        'expense_category_id',
        'fiscal_year',
        'semester_or_period',
        'allocated_amount',
        'notes',
    ];

    protected $casts = [
        'allocated_amount' => 'float',
    ];

    /**
     * Tahun ajaran terkait pagu anggaran ini.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class, 'academic_year_id');
    }

    /**
     * Kategori pos pengeluaran.
     */
    public function expenseCategory(): BelongsTo
    {
        return $this->belongsTo(ExpenseCategory::class, 'expense_category_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryLoan extends Model
{
    use HasFactory;

    protected $fillable = [
        'loan_code',
        'inventory_item_id',
        'borrower_type',
        'employee_id',
        'student_id',
        'borrower_name',
        'quantity',
        'purpose',
        'loan_date',
        'due_date',
        'returned_at',
        'status',
        'return_condition',
        'return_notes',
        'recorded_by_id',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'loan_date' => 'date:Y-m-d',
            'due_date' => 'date:Y-m-d',
            'returned_at' => 'datetime',
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id');
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by_id');
    }
}


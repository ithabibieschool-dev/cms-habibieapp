<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CashReconciliation extends Model
{
    use HasFactory;

    protected $table = 'cash_reconciliations';

    protected $fillable = [
        'reconciliation_number',
        'cash_account_id',
        'reconciliation_date',
        'system_balance',
        'actual_balance',
        'difference',
        'status',
        'is_locked',
        'proof_file',
        'notes',
        'closed_by',
        'approved_by',
        'approved_at',
    ];

    protected $casts = [
        'reconciliation_date' => 'date',
        'system_balance' => 'float',
        'actual_balance' => 'float',
        'difference' => 'float',
        'is_locked' => 'boolean',
        'approved_at' => 'datetime',
    ];

    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class);
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'closed_by');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
}


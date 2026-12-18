<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PartnerFeeSettlement extends Model
{
    protected $fillable = [
        'extracurricular_id',
        'partner_name',
        'partner_user_id',
        'period_month',
        'total_participants',
        'gross_revenue',
        'partner_share_percent',
        'partner_fee_amount',
        'school_share_amount',
        'cash_account_id',
        'status',
        'paid_at',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'gross_revenue' => 'decimal:2',
            'partner_share_percent' => 'decimal:2',
            'partner_fee_amount' => 'decimal:2',
            'school_share_amount' => 'decimal:2',
            'paid_at' => 'datetime',
        ];
    }

    public function extracurricular(): BelongsTo
    {
        return $this->belongsTo(Extracurricular::class);
    }

    public function partnerUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'partner_user_id');
    }

    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class);
    }
}

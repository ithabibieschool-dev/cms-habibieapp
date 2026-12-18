<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ExamType extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'scope_default',
        'requires_financial_clearance',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'requires_financial_clearance' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function examSchedules(): HasMany
    {
        return $this->hasMany(ExamSchedule::class);
    }
}

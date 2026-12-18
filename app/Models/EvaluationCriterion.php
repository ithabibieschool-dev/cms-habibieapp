<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EvaluationCriterion extends Model
{
    use HasFactory;

    protected $table = 'evaluation_criteria';

    protected $fillable = [
        'name',
        'code',
        'weight',
        'description',
        'default_narrative_template',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'weight' => 'float',
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function scores(): HasMany
    {
        return $this->hasMany(StudentEvaluationScore::class, 'evaluation_criterion_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}


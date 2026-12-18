<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IepGoal extends Model
{
    use HasFactory;

    protected $table = 'iep_goals';

    protected $fillable = [
        'iep_id',
        'subject_id',
        'category',
        'title',
        'description',
        'target_date',
        'status',
        'evidence_notes',
        'order',
    ];

    protected $casts = [
        'target_date' => 'date',
        'order' => 'integer',
    ];

    /**
     * Dokumen IEP induk.
     */
    public function iep(): BelongsTo
    {
        return $this->belongsTo(IndividualizedEducationPlan::class, 'iep_id');
    }

    /**
     * Mata pelajaran terkait (opsional).
     */
    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Karya portofolio yang mendukung pencapaian sasaran ini.
     */
    public function portfolios(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(StudentPortfolio::class, 'iep_goal_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SubjectTopicModule extends Model
{
    use HasFactory;

    protected $table = 'subject_topic_modules';

    protected $fillable = [
        'subject_topic_id',
        'name',
        'code',
        'description',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'subject_topic_id' => 'integer',
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function topic(): BelongsTo
    {
        return $this->belongsTo(SubjectTopic::class, 'subject_topic_id');
    }
}

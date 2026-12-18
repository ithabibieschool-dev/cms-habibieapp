<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class WhatsappLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'whatsapp_broadcast_id',
        'phone_number',
        'recipient_name',
        'recipient_type',
        'message_type',
        'message_body',
        'status',
        'provider',
        'provider_response',
        'error_message',
        'related_id',
        'related_type',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];

    public function broadcast(): BelongsTo
    {
        return $this->belongsTo(WhatsappBroadcast::class, 'whatsapp_broadcast_id');
    }

    public function related(): MorphTo
    {
        return $this->morphTo();
    }
}


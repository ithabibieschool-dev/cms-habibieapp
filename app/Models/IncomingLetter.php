<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IncomingLetter extends Model
{
    use HasFactory;

    protected $table = 'incoming_letters';

    protected $fillable = [
        'reference_number',
        'sender',
        'recipient',
        'subject',
        'letter_date',
        'received_date',
        'agenda_number',
        'urgency',
        'disposition_to',
        'disposition_notes',
        'file_path',
        'recorded_by',
        'status',
    ];

    protected $casts = [
        'letter_date' => 'date:Y-m-d',
        'received_date' => 'date:Y-m-d',
    ];

    /**
     * Staf Tata Usaha pencatat surat masuk.
     */
    public function recordedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}

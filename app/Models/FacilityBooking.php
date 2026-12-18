<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FacilityBooking extends Model
{
    protected $fillable = [
        'room_id', 'booked_by', 'title', 'booking_date', 'start_time', 'end_time', 'status', 'notes',
    ];

    protected function casts(): array
    {
        return ['booking_date' => 'date:Y-m-d'];
    }

    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    public function booker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'booked_by');
    }
}

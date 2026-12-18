<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BiometricAttendanceLog extends Model
{
    protected $fillable = [
        'device_id', 'scan_type', 'identifier', 'person_type', 'person_id', 'scanned_at', 'status', 'raw_payload',
    ];

    protected function casts(): array
    {
        return [
            'scanned_at' => 'datetime',
            'raw_payload' => 'array',
        ];
    }
}

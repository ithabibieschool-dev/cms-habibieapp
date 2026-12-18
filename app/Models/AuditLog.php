<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Http\Request;

class AuditLog extends Model
{
    use HasFactory;

    protected $table = 'audit_logs';

    protected $fillable = [
        'user_id',
        'action',
        'module',
        'description',
        'ip_address',
        'user_agent',
        'properties',
    ];

    protected $casts = [
        'properties' => 'array',
    ];

    /**
     * Pengguna yang melakukan aktivitas.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Helper praktis untuk mencatat entri log audit dari mana saja di aplikasi.
     */
    public static function record(
        string $action,
        string $module,
        string $description,
        ?array $properties = null,
        ?User $user = null,
        ?Request $request = null
    ): self {
        $req = $request ?? request();
        $usr = $user ?? (auth()->check() ? auth()->user() : null);

        return self::create([
            'user_id' => $usr?->id,
            'action' => strtoupper($action),
            'module' => $module,
            'description' => $description,
            'ip_address' => $req?->ip(),
            'user_agent' => $req?->userAgent(),
            'properties' => $properties,
        ]);
    }
}

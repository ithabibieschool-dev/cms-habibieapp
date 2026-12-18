<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LetterTemplate extends Model
{
    use HasFactory;

    protected $table = 'letter_templates';

    protected $fillable = [
        'code',
        'name',
        'letter_type',
        'code_format',
        'content_template',
        'signatory_title',
        'signatory_name',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Surat keluar yang diterbitkan menggunakan templat ini.
     */
    public function letters(): HasMany
    {
        return $this->hasMany(OfficialLetter::class);
    }
}

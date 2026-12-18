<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LibraryBook extends Model
{
    use HasFactory;

    protected $fillable = [
        'isbn',
        'code',
        'title',
        'author',
        'publisher',
        'publish_year',
        'category',
        'book_type',
        'total_copies',
        'available_copies',
        'shelf_location',
        'ebook_path',
        'cover_url',
        'late_fee_per_day',
        'description',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'publish_year' => 'integer',
            'total_copies' => 'integer',
            'available_copies' => 'integer',
            'late_fee_per_day' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function loans(): HasMany
    {
        return $this->hasMany(LibraryLoan::class);
    }
}


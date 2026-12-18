<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLibraryBookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $libraryBook = $this->route('libraryBook');

        return [
            'isbn' => ['nullable', 'string', 'max:50'],
            'code' => ['required', 'string', 'max:50', 'unique:library_books,code,' . ($libraryBook?->id ?? 'NULL')],
            'title' => ['required', 'string', 'max:255'],
            'author' => ['nullable', 'string', 'max:255'],
            'publisher' => ['nullable', 'string', 'max:255'],
            'publish_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'category' => ['required', 'in:buku_paket,fiksi,sains,referensi,ebook_digital'],
            'book_type' => ['required', 'in:fisik,ebook,hybrid'],
            'total_copies' => ['required', 'integer', 'min:0', 'max:1000'],
            'shelf_location' => ['nullable', 'string', 'max:100'],
            'late_fee_per_day' => ['required', 'numeric', 'min:0', 'max:100000'],
            'description' => ['nullable', 'string', 'max:2000'],
            'ebook_file' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
        ];
    }
}

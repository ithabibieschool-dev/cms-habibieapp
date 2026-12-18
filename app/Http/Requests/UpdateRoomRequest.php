<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRoomRequest extends FormRequest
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
        $room = $this->route('room');

        return [
            'school_branch_id' => 'nullable|exists:school_branches,id',
            'name' => 'required|string|max:100',
            'code' => 'required|string|max:30|unique:rooms,code,' . ($room?->id ?? 'NULL'),
            'type' => 'required|in:kelas_teori,laboratorium,perpustakaan,aula,lapangan,studio_praktik,ruang_konseling,lainnya',
            'building' => 'nullable|string|max:100',
            'capacity' => 'required|integer|min:1|max:1000',
            'facilities' => 'nullable',
            'description' => 'nullable|string|max:500',
            'is_active' => 'boolean',
        ];
    }
}

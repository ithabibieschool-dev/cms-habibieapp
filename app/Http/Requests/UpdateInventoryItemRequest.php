<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInventoryItemRequest extends FormRequest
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
        $inventory = $this->route('inventory');

        return [
            'code' => ['required', 'string', 'max:50', 'unique:inventory_items,code,' . ($inventory?->id ?? 'NULL')],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'in:alat_lab,elektronik_it,buku_referensi,alat_olahraga,alat_kesenian,furnitur_sarpras,lainnya'],
            'brand' => ['nullable', 'string', 'max:100'],
            'room_id' => ['nullable', 'exists:rooms,id'],
            'total_quantity' => ['required', 'integer', 'min:1', 'max:10000'],
            'unit' => ['required', 'string', 'max:30'],
            'condition' => ['required', 'in:baik,rusak_ringan,rusak_berat,dalam_perbaikan'],
            'acquisition_date' => ['nullable', 'date'],
            'unit_price' => ['nullable', 'numeric', 'min:0'],
            'maintenance_interval_days' => ['nullable', 'integer', 'min:1', 'max:3650'],
            'next_maintenance_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}

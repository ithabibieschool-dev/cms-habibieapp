<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreInventoryMaintenanceRequest extends FormRequest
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
        return [
            'inventory_item_id' => ['required', 'exists:inventory_items,id'],
            'maintenance_date' => ['required', 'date'],
            'maintenance_type' => ['required', 'in:rutin,perbaikan,kalibrasi,penggantian_part'],
            'technician_name' => ['nullable', 'string', 'max:150'],
            'cost' => ['nullable', 'numeric', 'min:0'],
            'condition_after' => ['required', 'in:baik,rusak_ringan,rusak_berat,dalam_perbaikan'],
            'description' => ['required', 'string', 'max:1000'],
            'next_maintenance_date' => ['nullable', 'date'],
        ];
    }
}

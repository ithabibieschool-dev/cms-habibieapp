<?php

namespace App\Services;

use App\Models\Employee;
use App\Models\InventoryItem;
use App\Models\InventoryLoan;
use App\Models\InventoryMaintenance;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryService
{
    /**
     * Buat barang/aset inventaris baru.
     */
    public function createItem(array $data): InventoryItem
    {
        $totalQty = max(1, (int) ($data['total_quantity'] ?? 1));
        $intervalDays = !empty($data['maintenance_interval_days']) ? (int) $data['maintenance_interval_days'] : null;

        $nextMaintenanceDate = $data['next_maintenance_date'] ?? null;
        if (!$nextMaintenanceDate && $intervalDays) {
            $baseDate = !empty($data['last_maintenance_date'])
                ? Carbon::parse($data['last_maintenance_date'])
                : (!empty($data['acquisition_date']) ? Carbon::parse($data['acquisition_date']) : Carbon::today());
            $nextMaintenanceDate = $baseDate->copy()->addDays($intervalDays)->toDateString();
        }

        return InventoryItem::create([
            'code' => strtoupper(trim($data['code'])),
            'name' => trim($data['name']),
            'category' => $data['category'] ?? 'alat_lab',
            'brand' => $data['brand'] ?? null,
            'room_id' => !empty($data['room_id']) ? (int) $data['room_id'] : null,
            'total_quantity' => $totalQty,
            'available_quantity' => $totalQty,
            'unit' => $data['unit'] ?? 'Unit',
            'condition' => $data['condition'] ?? 'baik',
            'acquisition_date' => $data['acquisition_date'] ?? null,
            'unit_price' => (float) ($data['unit_price'] ?? 0),
            'maintenance_interval_days' => $intervalDays,
            'last_maintenance_date' => $data['last_maintenance_date'] ?? null,
            'next_maintenance_date' => $nextMaintenanceDate,
            'notes' => $data['notes'] ?? null,
            'is_active' => $data['is_active'] ?? true,
        ]);
    }

    /**
     * Perbarui data barang inventaris dengan tetap menjaga konsistensi stok yang sedang dipinjam.
     */
    public function updateItem(InventoryItem $item, array $data): InventoryItem
    {
        $borrowedCount = max(0, $item->total_quantity - $item->available_quantity);
        $newTotalQty = max($borrowedCount, (int) ($data['total_quantity'] ?? $item->total_quantity));
        $newAvailableQty = max(0, $newTotalQty - $borrowedCount);

        $intervalDays = array_key_exists('maintenance_interval_days', $data)
            ? (!empty($data['maintenance_interval_days']) ? (int) $data['maintenance_interval_days'] : null)
            : $item->maintenance_interval_days;

        $item->update([
            'code' => strtoupper(trim($data['code'] ?? $item->code)),
            'name' => trim($data['name'] ?? $item->name),
            'category' => $data['category'] ?? $item->category,
            'brand' => array_key_exists('brand', $data) ? $data['brand'] : $item->brand,
            'room_id' => array_key_exists('room_id', $data) ? (!empty($data['room_id']) ? (int) $data['room_id'] : null) : $item->room_id,
            'total_quantity' => $newTotalQty,
            'available_quantity' => $newAvailableQty,
            'unit' => $data['unit'] ?? $item->unit,
            'condition' => $data['condition'] ?? $item->condition,
            'acquisition_date' => array_key_exists('acquisition_date', $data) ? $data['acquisition_date'] : $item->acquisition_date,
            'unit_price' => array_key_exists('unit_price', $data) ? (float) ($data['unit_price'] ?? 0) : $item->unit_price,
            'maintenance_interval_days' => $intervalDays,
            'next_maintenance_date' => array_key_exists('next_maintenance_date', $data) ? $data['next_maintenance_date'] : $item->next_maintenance_date,
            'notes' => array_key_exists('notes', $data) ? $data['notes'] : $item->notes,
            'is_active' => array_key_exists('is_active', $data) ? (bool) $data['is_active'] : $item->is_active,
        ]);

        return $item->fresh();
    }

    /**
     * Catat transaksi peminjaman barang inventaris oleh Guru/Staf atau Siswa.
     */
    public function borrowItem(array $data, ?int $recordedById = null): InventoryLoan
    {
        return DB::transaction(function () use ($data, $recordedById) {
            /** @var InventoryItem $item */
            $item = InventoryItem::lockForUpdate()->findOrFail($data['inventory_item_id']);

            $qty = max(1, (int) ($data['quantity'] ?? 1));

            if (!$item->is_active || in_array($item->condition, ['rusak_berat', 'dalam_perbaikan'], true)) {
                throw ValidationException::withMessages([
                    'inventory_item_id' => "Aset '{$item->name}' sedang tidak layak pakai atau dalam perbaikan.",
                ]);
            }

            if ($qty > $item->available_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => "Stok tersedia untuk '{$item->name}' hanya {$item->available_quantity} {$item->unit} (diminta: {$qty}).",
                ]);
            }

            $borrowerType = $data['borrower_type'] ?? 'pegawai';
            $employeeId = null;
            $studentId = null;
            $borrowerName = trim((string) ($data['borrower_name'] ?? ''));

            if ($borrowerType === 'pegawai' && !empty($data['employee_id'])) {
                $emp = Employee::findOrFail($data['employee_id']);
                $employeeId = $emp->id;
                $borrowerName = $emp->name;
            } elseif ($borrowerType === 'siswa' && !empty($data['student_id'])) {
                $std = Student::with('currentClass')->findOrFail($data['student_id']);
                $studentId = $std->id;
                $classLabel = $std->currentClass ? " ({$std->currentClass->name})" : '';
                $borrowerName = "{$std->name}{$classLabel}";
            }

            if ($borrowerName === '') {
                throw ValidationException::withMessages([
                    'borrower_name' => 'Identitas peminjam wajib dipilih.',
                ]);
            }

            $item->decrement('available_quantity', $qty);

            $prefix = 'LOAN/' . Carbon::now()->format('Ym') . '/';
            $seq = InventoryLoan::where('loan_code', 'like', "{$prefix}%")->count() + 1;
            $loanCode = $prefix . str_pad((string) $seq, 4, '0', STR_PAD_LEFT);

            return InventoryLoan::create([
                'loan_code' => $loanCode,
                'inventory_item_id' => $item->id,
                'borrower_type' => $borrowerType,
                'employee_id' => $employeeId,
                'student_id' => $studentId,
                'borrower_name' => $borrowerName,
                'quantity' => $qty,
                'purpose' => trim($data['purpose']),
                'loan_date' => $data['loan_date'] ?? Carbon::today()->toDateString(),
                'due_date' => $data['due_date'] ?? Carbon::today()->addDays(3)->toDateString(),
                'status' => 'dipinjam',
                'recorded_by_id' => $recordedById,
            ]);
        });
    }

    /**
     * Proses pengembalian barang inventaris dan pulihkan stok tersedia.
     */
    public function returnItem(InventoryLoan $loan, array $data, ?int $recordedById = null): InventoryLoan
    {
        return DB::transaction(function () use ($loan, $data, $recordedById) {
            if ($loan->status === 'dikembalikan') {
                return $loan;
            }

            /** @var InventoryItem $item */
            $item = InventoryItem::lockForUpdate()->findOrFail($loan->inventory_item_id);

            $restoredAvailable = min($item->total_quantity, $item->available_quantity + $loan->quantity);
            $returnCondition = $data['return_condition'] ?? 'baik';

            $itemUpdates = ['available_quantity' => $restoredAvailable];
            if (in_array($returnCondition, ['rusak_ringan', 'rusak_berat'], true)) {
                $itemUpdates['condition'] = $returnCondition;
            }
            $item->update($itemUpdates);

            $loan->update([
                'status' => 'dikembalikan',
                'returned_at' => Carbon::now(),
                'return_condition' => $returnCondition,
                'return_notes' => $data['return_notes'] ?? null,
                'recorded_by_id' => $recordedById ?? $loan->recorded_by_id,
            ]);

            return $loan->fresh();
        });
    }

    /**
     * Catat pemeliharaan/servis berkala dan perbarui jadwal pemeliharaan berikutnya.
     */
    public function recordMaintenance(array $data, ?int $recordedById = null): InventoryMaintenance
    {
        return DB::transaction(function () use ($data, $recordedById) {
            /** @var InventoryItem $item */
            $item = InventoryItem::lockForUpdate()->findOrFail($data['inventory_item_id']);

            $maintenanceDate = $data['maintenance_date'] ?? Carbon::today()->toDateString();
            $conditionAfter = $data['condition_after'] ?? 'baik';

            $nextDate = $data['next_maintenance_date'] ?? null;
            if (!$nextDate && $item->maintenance_interval_days) {
                $nextDate = Carbon::parse($maintenanceDate)
                    ->addDays($item->maintenance_interval_days)
                    ->toDateString();
            }

            $maintenance = InventoryMaintenance::create([
                'inventory_item_id' => $item->id,
                'maintenance_date' => $maintenanceDate,
                'maintenance_type' => $data['maintenance_type'] ?? 'rutin',
                'technician_name' => $data['technician_name'] ?? null,
                'cost' => (float) ($data['cost'] ?? 0),
                'condition_after' => $conditionAfter,
                'description' => trim($data['description']),
                'next_maintenance_date' => $nextDate,
                'recorded_by_id' => $recordedById,
            ]);

            $item->update([
                'condition' => $conditionAfter,
                'last_maintenance_date' => $maintenanceDate,
                'next_maintenance_date' => $nextDate ?? $item->next_maintenance_date,
            ]);

            return $maintenance;
        });
    }

    /**
     * Ambil daftar pengingat aset yang sudah melewati jadwal pemeliharaan (overdue),
     * mendekati jadwal pemeliharaan (H-14), atau dalam kondisi rusak.
     */
    public function getMaintenanceReminders(int $warningDays = 14): array
    {
        $today = Carbon::today();
        $thresholdDate = $today->copy()->addDays($warningDays)->toDateString();

        $items = InventoryItem::with('room')
            ->where('is_active', true)
            ->where(function ($q) use ($thresholdDate) {
                $q->whereNotNull('next_maintenance_date')
                    ->where('next_maintenance_date', '<=', $thresholdDate)
                    ->orWhereIn('condition', ['rusak_ringan', 'rusak_berat', 'dalam_perbaikan']);
            })
            ->orderBy('next_maintenance_date')
            ->get();

        return $items->map(function (InventoryItem $item) use ($today) {
            $nextDate = $item->next_maintenance_date ? Carbon::parse($item->next_maintenance_date) : null;
            $daysDiff = $nextDate ? $today->diffInDays($nextDate, false) : null;

            $urgency = 'due_soon';
            if ($item->condition === 'rusak_berat' || ($daysDiff !== null && $daysDiff < 0)) {
                $urgency = 'overdue';
            } elseif (in_array($item->condition, ['rusak_ringan', 'dalam_perbaikan'], true)) {
                $urgency = 'needs_repair';
            }

            return [
                'id' => $item->id,
                'code' => $item->code,
                'name' => $item->name,
                'category' => $item->category,
                'category_label' => $item->category_label,
                'room_name' => $item->room?->name ?? 'Gudang Umum',
                'condition' => $item->condition,
                'condition_label' => $item->condition_label,
                'last_maintenance_date' => $item->last_maintenance_date?->format('Y-m-d'),
                'next_maintenance_date' => $item->next_maintenance_date?->format('Y-m-d'),
                'days_remaining' => $daysDiff,
                'urgency' => $urgency,
            ];
        })->values()->all();
    }
}


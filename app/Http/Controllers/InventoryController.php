<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReturnInventoryLoanRequest;
use App\Http\Requests\StoreInventoryItemRequest;
use App\Http\Requests\StoreInventoryLoanRequest;
use App\Http\Requests\StoreInventoryMaintenanceRequest;
use App\Http\Requests\UpdateInventoryItemRequest;
use App\Models\Employee;
use App\Models\InventoryItem;
use App\Models\InventoryLoan;
use App\Models\InventoryMaintenance;
use App\Models\Room;
use App\Models\Student;
use App\Services\InventoryService;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function __construct(
        protected InventoryService $inventoryService
    ) {}

    /**
     * Halaman Utama Inventaris & Aset Fasilitas (Katalog, Peminjaman, Pemeliharaan Berkala).
     */
    public function index(Request $request): Response
    {
        $search = $request->query('search');
        $category = $request->query('category');
        $condition = $request->query('condition');
        $roomId = $request->query('room_id');
        $tab = $request->query('tab', 'catalog');

        // Sinkronisasi otomatis status pinjaman yang sudah melewati due_date menjadi 'terlambat'
        $todayDate = Carbon::today()->toDateString();
        if (InventoryLoan::where('status', 'dipinjam')->where('due_date', '<', $todayDate)->exists()) {
            InventoryLoan::where('status', 'dipinjam')
                ->where('due_date', '<', $todayDate)
                ->update(['status' => 'terlambat']);
        }

        $query = InventoryItem::with('room');

        if (!empty($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        if (!empty($category) && $category !== 'semua') {
            $query->where('category', $category);
        }

        if (!empty($condition) && $condition !== 'semua') {
            $query->where('condition', $condition);
        }

        if (!empty($roomId) && $roomId !== 'semua') {
            $query->where('room_id', (int) $roomId);
        }

        $items = $query->orderBy('name')->get();

        $loans = InventoryLoan::with(['item.room', 'employee', 'student'])
            ->latest('id')
            ->limit(100)
            ->get();

        $maintenances = InventoryMaintenance::with(['item.room', 'recordedBy'])
            ->latest('maintenance_date')
            ->latest('id')
            ->limit(100)
            ->get();

        $reminders = $this->inventoryService->getMaintenanceReminders(14);

        $itemStats = InventoryItem::selectRaw('COUNT(*) as total_skus, COALESCE(SUM(total_quantity), 0) as total_units, COALESCE(SUM(available_quantity), 0) as available_units')->first();
        $loanStats = InventoryLoan::toBase()
            ->selectRaw("
                COALESCE(SUM(CASE WHEN status IN ('dipinjam', 'terlambat') THEN quantity ELSE 0 END), 0) as borrowed_units,
                COUNT(CASE WHEN status = 'terlambat' THEN 1 END) as overdue_loans
            ")
            ->first();
        $activeLoansCount = (int) ($loanStats->borrowed_units ?? 0);
        $overdueLoansCount = (int) ($loanStats->overdue_loans ?? 0);

        $rooms = Room::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code', 'building']);
        $employees = Employee::where('is_active', true)->orderBy('name')->get(['id', 'name', 'nip', 'type']);
        $students = Student::where('status', 'aktif')
            ->with('currentClass:id,name')
            ->orderBy('name')
            ->get(['id', 'name', 'nis', 'nisn', 'current_class_id']);

        return Inertia::render('Inventory/Index', [
            'items' => $items,
            'loans' => $loans,
            'maintenances' => $maintenances,
            'reminders' => $reminders,
            'rooms' => $rooms,
            'employees' => $employees,
            'students' => $students,
            'activeTab' => $tab,
            'metrics' => [
                'total_skus' => (int) ($itemStats->total_skus ?? 0),
                'total_units' => (int) ($itemStats->total_units ?? 0),
                'available_units' => (int) ($itemStats->available_units ?? 0),
                'borrowed_units' => (int) $activeLoansCount,
                'overdue_loans' => $overdueLoansCount,
                'maintenance_alerts' => count($reminders),
            ],
            'filters' => [
                'search' => $search ?? '',
                'category' => $category ?? 'semua',
                'condition' => $condition ?? 'semua',
                'room_id' => $roomId ?? 'semua',
            ],
        ]);
    }

    /**
     * Tambah barang inventaris baru.
     */
    public function store(StoreInventoryItemRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $item = $this->inventoryService->createItem($validated);

        return redirect()->back()->with('success', "Aset inventaris '{$item->name}' ({$item->code}) berhasil ditambahkan.");
    }

    /**
     * Perbarui data barang inventaris.
     */
    public function update(UpdateInventoryItemRequest $request, InventoryItem $inventory): RedirectResponse
    {
        $validated = $request->validated();

        $this->inventoryService->updateItem($inventory, $validated);

        return redirect()->back()->with('success', "Data aset '{$inventory->name}' berhasil diperbarui.");
    }

    /**
     * Hapus barang inventaris jika tidak sedang dipinjam.
     */
    public function destroy(InventoryItem $inventory): RedirectResponse
    {
        $activeLoans = $inventory->loans()->whereIn('status', ['dipinjam', 'terlambat'])->count();
        if ($activeLoans > 0) {
            return redirect()->back()->with('error', "Aset '{$inventory->name}' tidak dapat dihapus karena masih ada {$activeLoans} transaksi peminjaman aktif.");
        }

        $name = $inventory->name;
        $inventory->delete();

        return redirect()->back()->with('success', "Aset '{$name}' berhasil dihapus dari katalog inventaris.");
    }

    /**
     * Catat peminjaman barang inventaris.
     */
    public function storeLoan(StoreInventoryLoanRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $loan = $this->inventoryService->borrowItem($validated, $request->user()?->id);

        return redirect()->back()->with('success', "Peminjaman barang ({$loan->loan_code}) untuk {$loan->borrower_name} berhasil dicatat.");
    }

    /**
     * Catat pengembalian barang inventaris.
     */
    public function returnLoan(ReturnInventoryLoanRequest $request, InventoryLoan $loan): RedirectResponse
    {
        $validated = $request->validated();

        $this->inventoryService->returnItem($loan, $validated, $request->user()?->id);

        return redirect()->back()->with('success', "Barang pinjaman {$loan->loan_code} telah dikembalikan dan stok dipulihkan.");
    }

    /**
     * Catat pemeliharaan / servis berkala aset.
     */
    public function storeMaintenance(StoreInventoryMaintenanceRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $this->inventoryService->recordMaintenance($validated, $request->user()?->id);

        return redirect()->back()->with('success', 'Catatan pemeliharaan berkala dan jadwal servis berikutnya berhasil disimpan.');
    }
}


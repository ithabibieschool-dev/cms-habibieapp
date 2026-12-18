<?php

namespace App\Services;

use App\Models\LibraryBook;
use App\Models\LibraryLoan;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LibraryService
{
    /**
     * Get library catalog, active/returned loans, and summary metrics.
     */
    public function getDashboardData(?string $search = null, ?string $category = null, ?string $loanStatus = null): array
    {
        $booksQuery = LibraryBook::query()->orderBy('title');

        if ($search) {
            $booksQuery->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('author', 'like', "%{$search}%")
                  ->orWhere('isbn', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

        if ($category && $category !== 'all') {
            $booksQuery->where('category', $category);
        }

        $books = $booksQuery->get();

        $loansQuery = LibraryLoan::with([
            'book:id,code,title,isbn,late_fee_per_day',
            'student:id,name,nis,nisn,current_class_id',
            'student.currentClass:id,name',
        ])->orderByDesc('id');

        if ($loanStatus && $loanStatus !== 'all') {
            if ($loanStatus === 'terlambat') {
                $loansQuery->where('status', 'dipinjam')
                    ->whereDate('due_date', '<', now()->toDateString());
            } else {
                $loansQuery->where('status', $loanStatus);
            }
        }

        $loans = $loansQuery->limit(150)->get()->map(function (LibraryLoan $loan) {
            $predictedDaysLate = $loan->days_late;
            $predictedFine = (float) $loan->fine_amount;

            if ($loan->status === 'dipinjam' && $loan->due_date) {
                $due = Carbon::parse($loan->due_date)->startOfDay();
                $today = now()->startOfDay();
                if ($today->gt($due)) {
                    $predictedDaysLate = (int) $due->diffInDays($today);
                    $predictedFine = $predictedDaysLate * (float) ($loan->book?->late_fee_per_day ?? 1000);
                }
            }

            return [
                'id' => $loan->id,
                'loan_code' => $loan->loan_code,
                'library_book_id' => $loan->library_book_id,
                'book_title' => $loan->book?->title ?? '-',
                'book_code' => $loan->book?->code ?? '-',
                'student_id' => $loan->student_id,
                'student_name' => $loan->student?->name ?? '-',
                'student_nis' => $loan->student?->nis ?? '-',
                'class_name' => $loan->student?->currentClass?->name ?? '-',
                'borrowed_at' => $loan->borrowed_at?->format('Y-m-d'),
                'due_date' => $loan->due_date?->format('Y-m-d'),
                'returned_at' => $loan->returned_at?->format('Y-m-d'),
                'status' => $loan->status,
                'is_overdue' => $loan->status === 'dipinjam' && $loan->due_date && $loan->due_date->lt(now()->startOfDay()),
                'days_late' => (int) $predictedDaysLate,
                'fine_amount' => (float) $predictedFine,
                'fine_paid' => (bool) $loan->fine_paid,
                'notes' => $loan->notes,
            ];
        });

        $totalPhysicalCopies = (int) LibraryBook::whereIn('book_type', ['fisik', 'hybrid'])->sum('total_copies');
        $totalEbooks = (int) LibraryBook::whereIn('book_type', ['ebook', 'hybrid'])->orWhereNotNull('ebook_path')->count();
        $activeLoansCount = (int) LibraryLoan::where('status', 'dipinjam')->count();
        $overdueLoansCount = (int) LibraryLoan::where('status', 'dipinjam')
            ->whereDate('due_date', '<', now()->toDateString())
            ->count();
        $totalFinesCollected = (float) LibraryLoan::where('fine_paid', true)->sum('fine_amount');

        return [
            'books' => $books,
            'loans' => $loans,
            'students' => Student::with('currentClass:id,name')
                ->where('status', 'aktif')
                ->orderBy('name')
                ->limit(200)
                ->get(['id', 'name', 'nis', 'nisn', 'current_class_id']),
            'stats' => [
                'total_titles' => $books->count(),
                'total_physical_copies' => $totalPhysicalCopies,
                'total_ebooks' => $totalEbooks,
                'active_loans' => $activeLoansCount,
                'overdue_loans' => $overdueLoansCount,
                'total_fines_collected' => $totalFinesCollected,
            ],
        ];
    }

    public function storeBook(array $data, ?UploadedFile $ebookFile = null): LibraryBook
    {
        if ($ebookFile) {
            $data['ebook_path'] = $ebookFile->store('library/ebooks', 'local');
        }

        $totalCopies = isset($data['total_copies']) ? (int) $data['total_copies'] : 1;
        $data['total_copies'] = $totalCopies;
        $data['available_copies'] = $data['available_copies'] ?? $totalCopies;

        if (empty($data['code'])) {
            $data['code'] = 'LIB-' . strtoupper(Str::random(6));
        }

        unset($data['ebook_file']);

        return LibraryBook::create($data);
    }

    public function updateBook(LibraryBook $book, array $data, ?UploadedFile $ebookFile = null): LibraryBook
    {
        if ($ebookFile) {
            if ($book->ebook_path && Storage::disk('local')->exists($book->ebook_path)) {
                Storage::disk('local')->delete($book->ebook_path);
            }
            $data['ebook_path'] = $ebookFile->store('library/ebooks', 'local');
        }

        if (isset($data['total_copies'])) {
            $diff = (int) $data['total_copies'] - (int) $book->total_copies;
            $data['available_copies'] = max(0, (int) $book->available_copies + $diff);
        }

        unset($data['ebook_file']);

        $book->update($data);
        return $book;
    }

    public function deleteBook(LibraryBook $book): void
    {
        if ($book->ebook_path && Storage::disk('local')->exists($book->ebook_path)) {
            Storage::disk('local')->delete($book->ebook_path);
        }
        $book->delete();
    }

    /**
     * Borrow a book using student ID, NIS, or NISN.
     */
    public function borrowBook(array $data, ?int $issuedBy = null): LibraryLoan
    {
        return DB::transaction(function () use ($data, $issuedBy) {
            $book = LibraryBook::lockForUpdate()->findOrFail($data['library_book_id']);

            if ($book->available_copies <= 0) {
                throw ValidationException::withMessages([
                    'library_book_id' => "Stok buku \"{$book->title}\" sedang habis dipinjam.",
                ]);
            }

            $student = null;
            if (!empty($data['student_id'])) {
                $student = Student::find($data['student_id']);
            } elseif (!empty($data['student_identifier'])) {
                $identifier = trim((string) $data['student_identifier']);
                $student = Student::where('nis', $identifier)
                    ->orWhere('nisn', $identifier)
                    ->first();

                if (!$student && is_numeric($identifier)) {
                    $student = Student::find((int) $identifier);
                }
            }

            if (!$student) {
                throw ValidationException::withMessages([
                    'student_identifier' => 'Siswa dengan nomor identitas / NIS / NISN tersebut tidak ditemukan.',
                ]);
            }

            $book->decrement('available_copies');

            $borrowedAt = $data['borrowed_at'] ?? now()->toDateString();
            $dueDate = $data['due_date'] ?? Carbon::parse($borrowedAt)->addDays(7)->toDateString();

            return LibraryLoan::create([
                'library_book_id' => $book->id,
                'student_id' => $student->id,
                'loan_code' => 'LOAN-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4)),
                'borrowed_at' => $borrowedAt,
                'due_date' => $dueDate,
                'status' => 'dipinjam',
                'notes' => $data['notes'] ?? null,
                'issued_by' => $issuedBy,
            ]);
        });
    }

    /**
     * Return a borrowed book, calculating overdue days & fine automatically and restoring available stock.
     */
    public function returnBook(LibraryLoan $loan, array $data, ?int $receivedBy = null): LibraryLoan
    {
        return DB::transaction(function () use ($loan, $data, $receivedBy) {
            if ($loan->status === 'dikembalikan') {
                throw ValidationException::withMessages([
                    'loan' => 'Buku ini sudah tercatat dikembalikan sebelumnya.',
                ]);
            }

            $book = LibraryBook::lockForUpdate()->findOrFail($loan->library_book_id);

            $returnedAt = Carbon::parse($data['returned_at'] ?? now()->toDateString())->startOfDay();
            $dueDate = Carbon::parse($loan->due_date)->startOfDay();

            $daysLate = 0;
            if ($returnedAt->gt($dueDate)) {
                $daysLate = (int) $dueDate->diffInDays($returnedAt);
            }

            $lateFeePerDay = (float) ($book->late_fee_per_day ?? 1000);
            $fineAmount = $daysLate * $lateFeePerDay;

            $loan->update([
                'returned_at' => $returnedAt->toDateString(),
                'status' => 'dikembalikan',
                'days_late' => $daysLate,
                'fine_amount' => $fineAmount,
                'fine_paid' => $fineAmount > 0 ? (bool) ($data['fine_paid'] ?? false) : true,
                'notes' => $data['notes'] ?? $loan->notes,
                'received_by' => $receivedBy,
            ]);

            if ($book->available_copies < $book->total_copies) {
                $book->increment('available_copies');
            }

            return $loan->fresh();
        });
    }
}


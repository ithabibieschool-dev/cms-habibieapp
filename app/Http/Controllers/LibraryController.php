<?php

namespace App\Http\Controllers;

use App\Http\Requests\ReturnLibraryLoanRequest;
use App\Http\Requests\StoreLibraryBookRequest;
use App\Http\Requests\StoreLibraryLoanRequest;
use App\Http\Requests\UpdateLibraryBookRequest;
use App\Models\AuditLog;
use App\Models\LibraryBook;
use App\Models\LibraryLoan;
use App\Services\LibraryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LibraryController extends Controller
{
    public function __construct(
        protected LibraryService $libraryService
    ) {}

    public function index(Request $request): Response
    {
        $search = $request->input('search');
        $category = $request->input('category', 'all');
        $loanStatus = $request->input('loan_status', 'all');

        $data = $this->libraryService->getDashboardData($search, $category, $loanStatus);

        return Inertia::render('Library/Index', array_merge($data, [
            'filters' => [
                'search' => $search ?? '',
                'category' => $category,
                'loan_status' => $loanStatus,
            ],
        ]));
    }

    public function storeBook(StoreLibraryBookRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $book = $this->libraryService->storeBook($validated, $request->file('ebook_file'));

        AuditLog::record('CREATE', 'E-Library', "Menambahkan katalog buku: {$book->title} ({$book->code})");

        return redirect()->back()->with('success', "Buku \"{$book->title}\" berhasil ditambahkan ke katalog E-Library.");
    }

    public function updateBook(UpdateLibraryBookRequest $request, LibraryBook $libraryBook): RedirectResponse
    {
        $validated = $request->validated();

        $this->libraryService->updateBook($libraryBook, $validated, $request->file('ebook_file'));

        return redirect()->back()->with('success', "Data buku \"{$libraryBook->title}\" berhasil diperbarui.");
    }

    public function destroyBook(LibraryBook $libraryBook): RedirectResponse
    {
        $title = $libraryBook->title;
        $this->libraryService->deleteBook($libraryBook);

        return redirect()->back()->with('success', "Buku \"{$title}\" berhasil dihapus dari katalog.");
    }

    public function storeLoan(StoreLibraryLoanRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $loan = $this->libraryService->borrowBook($validated, $request->user()?->id);

        return redirect()->back()->with('success', "Peminjaman buku berhasil dicatat dengan kode {$loan->loan_code}.");
    }

    public function returnLoan(ReturnLibraryLoanRequest $request, LibraryLoan $libraryLoan): RedirectResponse
    {
        $validated = $request->validated();

        $loan = $this->libraryService->returnBook($libraryLoan, $validated, $request->user()?->id);

        $fineMsg = $loan->fine_amount > 0
            ? ' (Terlambat ' . $loan->days_late . ' hari, Denda Rp ' . number_format((float) $loan->fine_amount, 0, ',', '.') . ')'
            : ' (Tepat waktu, tanpa denda)';

        return redirect()->back()->with('success', "Buku telah dikembalikan{$fineMsg}.");
    }

    public function streamEbook(LibraryBook $libraryBook): StreamedResponse
    {
        if (!$libraryBook->ebook_path || !Storage::disk('local')->exists($libraryBook->ebook_path)) {
            abort(404, 'Berkas E-Book digital tidak tersedia untuk buku ini.');
        }

        return Storage::disk('local')->response(
            $libraryBook->ebook_path,
            str()->slug($libraryBook->title) . '.pdf',
            ['Content-Type' => 'application/pdf']
        );
    }
}

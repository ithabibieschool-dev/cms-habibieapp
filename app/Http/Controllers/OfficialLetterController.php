<?php

namespace App\Http\Controllers;

use App\Http\Requests\CancelOfficialLetterRequest;
use App\Http\Requests\StoreOfficialLetterRequest;
use App\Models\OfficialLetter;
use App\Services\LetterService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OfficialLetterController extends Controller
{
    public function __construct(
        protected LetterService $letterService
    ) {}

    /**
     * Menampilkan daftar buku agenda surat keluar, surat masuk, statistik, dan form penerbitan.
     */
    public function index(Request $request): Response
    {
        $filters = $request->only([
            'search',
            'letter_type',
            'status',
            'start_date',
            'end_date',
            'tab',
            'incoming_search',
            'incoming_urgency',
            'incoming_status',
        ]);

        return Inertia::render('Administration/Letters/Index', [
            'letters' => $this->letterService->getLetters($filters),
            'incomingLetters' => $this->letterService->getIncomingLetters($filters),
            'stats' => $this->letterService->getStats(),
            'templates' => $this->letterService->getTemplates(),
            'students' => $this->letterService->getActiveStudents(),
            'filters' => $filters,
        ]);
    }

    /**
     * Menerbitkan surat keluar dinas baru.
     */
    public function store(StoreOfficialLetterRequest $request): RedirectResponse
    {
        $letter = $this->letterService->createOfficialLetter(
            $request->validated(),
            $request->user()?->id
        );

        return back()->with('success', "Surat dinas resmi dengan nomor {$letter->letter_number} berhasil diterbitkan.");
    }

    /**
     * Membatalkan surat yang telah terbit.
     */
    public function cancel(CancelOfficialLetterRequest $request, OfficialLetter $officialLetter): RedirectResponse
    {
        $validated = $request->validated();

        $this->letterService->cancelOfficialLetter($officialLetter, $validated['reason']);

        return back()->with('success', "Surat nomor {$officialLetter->letter_number} berhasil dibatalkan.");
    }

    /**
     * Menghapus draf surat.
     */
    public function destroy(OfficialLetter $officialLetter): RedirectResponse
    {
        if ($officialLetter->status === 'terbit') {
            return back()->with('error', 'Surat yang berstatus resmi terbit tidak dapat dihapus, gunakan opsi batalkan surat.');
        }

        $officialLetter->delete();

        return back()->with('success', 'Surat berhasil dihapus.');
    }
}

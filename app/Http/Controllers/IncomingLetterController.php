<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreIncomingLetterRequest;
use App\Http\Requests\UpdateIncomingLetterDispositionRequest;
use App\Models\IncomingLetter;
use App\Services\LetterService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class IncomingLetterController extends Controller
{
    public function __construct(
        protected LetterService $letterService
    ) {}

    /**
     * Mencatat surat masuk fisik ke dalam agenda buku persuratan.
     */
    public function store(StoreIncomingLetterRequest $request): RedirectResponse
    {
        $letter = $this->letterService->createIncomingLetter(
            $request->validated(),
            $request->file('file'),
            $request->user()?->id
        );

        return back()->with('success', "Surat masuk berhasil dicatat dengan Nomor Agenda {$letter->agenda_number}.");
    }

    /**
     * Memperbarui lembar disposisi pimpinan terhadap surat masuk.
     */
    public function updateDisposition(UpdateIncomingLetterDispositionRequest $request, IncomingLetter $incomingLetter): RedirectResponse
    {
        $validated = $request->validated();

        $this->letterService->updateIncomingLetterDisposition($incomingLetter, $validated);

        return back()->with('success', "Disposisi surat agenda {$incomingLetter->agenda_number} berhasil diperbarui.");
    }

    /**
     * Menghapus catatan surat masuk dari buku agenda.
     */
    public function destroy(IncomingLetter $incomingLetter): RedirectResponse
    {
        $agendaNumber = $incomingLetter->agenda_number;
        $this->letterService->deleteIncomingLetter($incomingLetter);

        return back()->with('success', "Data surat masuk agenda {$agendaNumber} berhasil dihapus.");
    }
}

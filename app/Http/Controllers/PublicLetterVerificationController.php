<?php

namespace App\Http\Controllers;

use App\Services\LetterService;
use Inertia\Inertia;
use Inertia\Response;

class PublicLetterVerificationController extends Controller
{
    public function __construct(
        protected LetterService $letterService
    ) {}

    /**
     * Memvalidasi dan menampilkan informasi keabsahan surat dinas resmi sekolah.
     */
    public function show(string $code): Response
    {
        $letter = $this->letterService->verifyPublicLetter($code);

        return Inertia::render('Public/VerifyLetter', [
            'letter' => $letter,
            'verificationCode' => $code,
            'isValid' => $letter !== null && $letter->status === 'terbit',
        ]);
    }
}

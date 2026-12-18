<?php

namespace App\Http\Controllers;

use App\Http\Requests\PrintStudentCardBatchRequest;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Services\StudentCardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentCardController extends Controller
{
    public function __construct(
        protected StudentCardService $studentCardService
    ) {}

    /**
     * Halaman manajemen dan pratinjau cetak kartu pelajar.
     */
    public function index(Request $request): Response
    {
        $classes = SchoolClass::with('gradeLevel')
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level_id']);

        $selectedClassId = $request->query('class_id')
            ? (int) $request->query('class_id')
            : ($classes->first()?->id ?? 0);

        $cardData = null;
        if ($selectedClassId > 0) {
            $cardData = $this->studentCardService->getClassCardData($selectedClassId);
        }

        return Inertia::render('Students/Cards/Index', [
            'classes' => $classes,
            'selectedClassId' => $selectedClassId,
            'cardData' => $cardData,
        ]);
    }

    /**
     * Halaman pratinjau dan dialog cetak untuk kartu siswa tunggal.
     */
    public function printSingle(Student $student): Response
    {
        $cardData = $this->studentCardService->getSingleCardData($student);

        return Inertia::render('Students/Cards/PrintSingle', [
            'cardData' => $cardData,
        ]);
    }

    /**
     * Halaman cetak massal A4 kartu pelajar untuk satu rombel kelas.
     */
    public function printBatch(PrintStudentCardBatchRequest $request): Response
    {
        $validated = $request->validated();

        $batchData = $this->studentCardService->getClassCardData((int) $validated['class_id']);

        return Inertia::render('Students/Cards/PrintBatch', [
            'batchData' => $batchData,
        ]);
    }

    /**
     * Laman publik verifikasi keaslian kartu pelajar saat QR dipindai kamera.
     */
    public function verifyCard(string $identifier): Response
    {
        $verificationData = $this->studentCardService->verifyStudent($identifier);

        return Inertia::render('Public/VerifyStudentCard', [
            'data' => $verificationData,
            'identifier' => $identifier,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCounselingRecordRequest;
use App\Http\Requests\UpdateCounselingRecordRequest;
use App\Models\AcademicYear;
use App\Models\CounselingRecord;
use App\Models\Student;
use App\Services\CounselingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CounselingRecordController extends Controller
{
    public function __construct(
        protected CounselingService $counselingService
    ) {}

    /**
     * Display a listing of counseling and discipline records.
     */
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->query('search'),
            'type' => $request->query('type'),
            'status' => $request->query('status'),
            'student_id' => $request->query('student_id'),
        ];

        $activeYear = AcademicYear::where('is_active', true)->first();
        $records = $this->counselingService->getRecords($filters);
        $stats = $this->counselingService->getDashboardStats($activeYear?->id);

        $students = Student::where('status', 'aktif')
            ->with('currentClass:id,name')
            ->orderBy('name')
            ->get(['id', 'name', 'nisn', 'nis', 'current_class_id']);

        return Inertia::render('Counseling/Index', [
            'records' => $records,
            'stats' => $stats,
            'students' => $students,
            'filters' => $filters,
        ]);
    }

    /**
     * Store a newly created counseling/discipline record.
     */
    public function store(StoreCounselingRecordRequest $request): RedirectResponse
    {
        $this->counselingService->createRecord(
            $request->validated(),
            $request->user()->id
        );

        return redirect()->back()->with('success', 'Catatan bimbingan konseling / kedisiplinan berhasil ditambahkan.');
    }

    /**
     * Update the specified counseling/discipline record.
     */
    public function update(UpdateCounselingRecordRequest $request, CounselingRecord $counselingRecord): RedirectResponse
    {
        $this->counselingService->updateRecord(
            $counselingRecord,
            $request->validated()
        );

        return redirect()->back()->with('success', 'Catatan bimbingan konseling / kedisiplinan berhasil diperbarui.');
    }

    /**
     * Remove the specified record.
     */
    public function destroy(CounselingRecord $counselingRecord): RedirectResponse
    {
        $this->counselingService->deleteRecord($counselingRecord);

        return redirect()->back()->with('success', 'Catatan bimbingan konseling / kedisiplinan berhasil dihapus.');
    }
}

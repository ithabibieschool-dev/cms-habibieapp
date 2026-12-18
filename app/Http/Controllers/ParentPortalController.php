<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Services\ParentPortalService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParentPortalController extends Controller
{
    public function __construct(
        protected ParentPortalService $parentPortalService
    ) {}

    /**
     * Menampilkan Dasbor Portal Orang Tua untuk memantau absensi, nilai, portofolio, dan tagihan anak.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $availableStudents = $this->parentPortalService->getAvailableStudents($user);

        if ($availableStudents->isEmpty()) {
            return Inertia::render('ParentPortal/Index', [
                'availableStudents' => [],
                'activeStudentId' => null,
                'overview' => null,
            ]);
        }

        // Tentukan anak aktif yang sedang dilihat
        $requestedId = $request->input('student_id');
        $activeStudent = $requestedId
            ? $availableStudents->firstWhere('id', (int) $requestedId)
            : $availableStudents->first();

        if (!$activeStudent) {
            $activeStudent = $availableStudents->first();
        }

        $overview = $this->parentPortalService->getStudentOverview($activeStudent);

        return Inertia::render('ParentPortal/Index', [
            'availableStudents' => $availableStudents,
            'activeStudentId' => $activeStudent->id,
            'overview' => $overview,
        ]);
    }
}

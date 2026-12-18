<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ApiPortalLoginRequest;
use App\Models\HsEvaluation;
use App\Models\HsLearningPlan;
use App\Models\SchoolCalendarEvent;
use App\Models\Student;
use App\Models\StudentFuturePlan;
use App\Models\StudentProject;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class ApiPortalController extends Controller
{
    public function login(ApiPortalLoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        $user = User::where('email', $credentials['email'])->first();
        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Kredensial tidak valid.'], 401);
        }

        $token = $user->createToken($credentials['device_name'] ?? 'api-client')->plainTextToken;

        return response()->json([
            'token' => $token,
            'token_type' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Berhasil logout.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->getRoleNames(),
            'permissions' => $user->getAllPermissions()->pluck('name'),
        ]);
    }

    public function students(Request $request): JsonResponse
    {
        $students = Student::with('currentClass:id,name')
            ->where('status', 'aktif')
            ->orderBy('name')
            ->paginate(20);

        return response()->json($students);
    }

    public function calendar(): JsonResponse
    {
        $events = SchoolCalendarEvent::whereDate('start_date', '>=', now()->subDays(7)->toDateString())
            ->orderBy('start_date')
            ->limit(50)
            ->get();

        return response()->json(['data' => $events]);
    }

    public function oneUnitData(Student $student): JsonResponse
    {
        $this->authorize('view', $student);

        return response()->json([
            'student' => $student->only(['id', 'name', 'nis', 'nisn', 'learning_type', 'status']),
            'hs_plans' => HsLearningPlan::where('student_id', $student->id)->latest()->get(),
            'hs_evaluations' => HsEvaluation::where('student_id', $student->id)->latest('evaluation_date')->get(),
            'projects' => StudentProject::where('student_id', $student->id)->latest()->get(),
            'future_plans' => StudentFuturePlan::where('student_id', $student->id)->latest()->get(),
        ]);
    }
}

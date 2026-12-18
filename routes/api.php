<?php

use App\Http\Controllers\Api\V1\ApiPortalController;
use App\Http\Controllers\Api\V1\BiometricAttendanceController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/auth/login', [ApiPortalController::class, 'login'])->middleware('throttle:10,1');
    Route::post('/biometric/attendance', [BiometricAttendanceController::class, 'ingest'])->middleware('throttle:120,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [ApiPortalController::class, 'logout']);
        Route::get('/me', [ApiPortalController::class, 'me']);
        Route::get('/students', [ApiPortalController::class, 'students'])->middleware('permission:students.view');
        Route::get('/calendar', [ApiPortalController::class, 'calendar']);
        Route::get('/one-unit-data/{student}', [ApiPortalController::class, 'oneUnitData'])
            ->middleware('permission:students.view|academic.coaching|lms.iep.manage|support.observe|partner.portal|parent_portal.access|student_portal.access');
    });
});

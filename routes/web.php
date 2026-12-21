<?php

use App\Http\Controllers\AcademicYearController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SchoolClassController;
use App\Http\Controllers\SettingController;
use Illuminate\Support\Facades\Route;

Route::get('/', [\App\Http\Controllers\PublicLinktreeController::class, 'index'])->name('home');

Route::get('/welcome', function () {
    return redirect()->route('home');
})->name('welcome');

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

// Verifikasi Publik Keaslian E-Surat via Scan QR
Route::get('/verify-letter/{code}', [\App\Http\Controllers\PublicLetterVerificationController::class, 'show'])
    ->middleware('throttle:30,1')
    ->name('letters.verify-public');

// Portal Publik Admisi & PPDB Online Mandiri
Route::get('/ppdb', [\App\Http\Controllers\PublicAdmissionController::class, 'index'])->name('ppdb.index');
Route::post('/ppdb', [\App\Http\Controllers\PublicAdmissionController::class, 'store'])->middleware('throttle:10,1')->name('ppdb.store');
Route::get('/ppdb/check', [\App\Http\Controllers\PublicAdmissionController::class, 'checkStatus'])->middleware('throttle:30,1')->name('ppdb.check');
Route::post('/ppdb/check', [\App\Http\Controllers\PublicAdmissionController::class, 'queryStatus'])->middleware('throttle:10,1')->name('ppdb.query');

// Verifikasi Publik Keaslian Kartu Pelajar Digital via Scan QR
Route::get('/verify-student/{identifier}', [\App\Http\Controllers\StudentCardController::class, 'verifyCard'])
    ->middleware('throttle:30,1')
    ->name('students.verify-card');

// Formulir Publik Trial Class & Laman Penawaran Biaya
Route::get('/trial-class', [\App\Http\Controllers\PublicTrialClassController::class, 'index'])->name('public.trial-class.index');
Route::post('/trial-class', [\App\Http\Controllers\PublicTrialClassController::class, 'store'])->middleware('throttle:10,1')->name('public.trial-class.store');
Route::get('/trial-class/success/{registrationNumber}', [\App\Http\Controllers\PublicTrialClassController::class, 'success'])
    ->middleware('throttle:30,1')
    ->where('registrationNumber', '.*')
    ->name('public.trial-class.success');
Route::get('/pendaftaran', [\App\Http\Controllers\PublicTrialClassController::class, 'inquiryIndex'])->name('public.parent-inquiry.index');
Route::post('/pendaftaran', [\App\Http\Controllers\PublicTrialClassController::class, 'inquiryStore'])->middleware('throttle:10,1')->name('public.parent-inquiry.store');
Route::get('/pendaftaran/success/{registrationNumber}', [\App\Http\Controllers\PublicTrialClassController::class, 'inquirySuccess'])
    ->middleware('throttle:30,1')
    ->where('registrationNumber', '.*')
    ->name('public.parent-inquiry.success');
Route::get('/trial-offer/{offerNumber}', [\App\Http\Controllers\PublicTrialClassController::class, 'showOffer'])
    ->middleware('throttle:30,1')
    ->where('offerNumber', '.*')
    ->name('public.trial-offer.show');

// Laman Publik Linktree & Tautan Cepat Sekolah
Route::get('/links', [\App\Http\Controllers\PublicLinktreeController::class, 'index'])->name('public.links');
Route::get('/linktree', [\App\Http\Controllers\PublicLinktreeController::class, 'index']);
Route::get('/bio', [\App\Http\Controllers\PublicLinktreeController::class, 'index']);

Route::middleware('auth')->group(function () {
    // API Wilayah Indonesia (Cached Proxy: Provinsi -> Kab/Kota -> Kecamatan -> Kelurahan -> Kode Pos)
    Route::prefix('api/regions')->name('api.regions.')->group(function () {
        Route::get('/provinces', [\App\Http\Controllers\IndonesiaRegionController::class, 'provinces'])->name('provinces');
        Route::get('/regencies', [\App\Http\Controllers\IndonesiaRegionController::class, 'regencies'])->name('regencies');
        Route::get('/districts', [\App\Http\Controllers\IndonesiaRegionController::class, 'districts'])->name('districts');
        Route::get('/villages', [\App\Http\Controllers\IndonesiaRegionController::class, 'villages'])->name('villages');
        Route::get('/postal-codes', [\App\Http\Controllers\IndonesiaRegionController::class, 'postalCodes'])->name('postal-codes');
    });

    // ----------------------------------------------------
    // GRUP 1: AKADEMIK & KURIKULUM (academic.manage)
    // ----------------------------------------------------
    Route::middleware('permission:academic.manage')->group(function () {
        Route::get('/academic', [AcademicYearController::class, 'index'])->name('academic.index');
        Route::post('/academic/years', [AcademicYearController::class, 'store'])->name('academic.years.store');
        Route::put('/academic/years/{academicYear}', [AcademicYearController::class, 'update'])->name('academic.years.update');
        Route::delete('/academic/years/{academicYear}', [AcademicYearController::class, 'destroy'])->name('academic.years.destroy');
        Route::patch('/academic/years/{academicYear}/set-active', [AcademicYearController::class, 'setActive'])->name('academic.years.set-active');
        Route::post('/academic/subject-types', [\App\Http\Controllers\SubjectTypeController::class, 'store'])->name('academic.subject-types.store');
        Route::patch('/academic/subject-types/{subjectType}', [\App\Http\Controllers\SubjectTypeController::class, 'update'])->name('academic.subject-types.update');
        Route::delete('/academic/subject-types/{subjectType}', [\App\Http\Controllers\SubjectTypeController::class, 'destroy'])->name('academic.subject-types.destroy');

        Route::put('/academic/semesters/{semester}', [AcademicYearController::class, 'updateSemester'])->name('academic.semesters.update');
        Route::patch('/academic/semesters/{semester}/set-active', [AcademicYearController::class, 'setActiveSemester'])->name('academic.semesters.set-active');
        Route::put('/academic/quarters/{quarter}', [AcademicYearController::class, 'updateQuarter'])->name('academic.quarters.update');
        Route::patch('/academic/quarters/{quarter}/set-active', [AcademicYearController::class, 'setActiveQuarter'])->name('academic.quarters.set-active');

        Route::post('/academic/classes/clone', [SchoolClassController::class, 'clone'])->name('academic.classes.clone');
        Route::post('/academic/classes', [SchoolClassController::class, 'store'])->name('academic.classes.store');
        Route::put('/academic/classes/{class}', [SchoolClassController::class, 'update'])->name('academic.classes.update');
        Route::delete('/academic/classes/{class}', [SchoolClassController::class, 'destroy'])->name('academic.classes.destroy');

        Route::post('/academic/grade-levels', [\App\Http\Controllers\GradeLevelController::class, 'store'])->name('academic.grade-levels.store');
        Route::put('/academic/grade-levels/{gradeLevel}', [\App\Http\Controllers\GradeLevelController::class, 'update'])->name('academic.grade-levels.update');
        Route::delete('/academic/grade-levels/{gradeLevel}', [\App\Http\Controllers\GradeLevelController::class, 'destroy'])->name('academic.grade-levels.destroy');

        Route::get('/curriculum', [\App\Http\Controllers\SubjectController::class, 'index'])->name('curriculum.index');
        Route::post('/curriculum', [\App\Http\Controllers\SubjectController::class, 'storeCurriculum'])->name('curriculum.store');
        Route::post('/curriculum/subjects', [\App\Http\Controllers\SubjectController::class, 'store'])->name('subjects.store');
        Route::post('/curriculum/subjects/bulk', [\App\Http\Controllers\SubjectController::class, 'storeBulk'])->name('subjects.bulk-store');
        Route::put('/curriculum/subjects/{subject}', [\App\Http\Controllers\SubjectController::class, 'update'])->name('subjects.update');
        Route::delete('/curriculum/subjects/{subject}', [\App\Http\Controllers\SubjectController::class, 'destroy'])->name('subjects.destroy');

        // Modul Kategori Kurikulum, Kategori Mata Pelajaran & Level Kesulitan
        Route::post('/curriculum-categories', [\App\Http\Controllers\CurriculumCategoryController::class, 'store'])->name('curriculum-categories.store');
        Route::put('/curriculum-categories/{curriculumCategory}', [\App\Http\Controllers\CurriculumCategoryController::class, 'update'])->name('curriculum-categories.update');
        Route::delete('/curriculum-categories/{curriculumCategory}', [\App\Http\Controllers\CurriculumCategoryController::class, 'destroy'])->name('curriculum-categories.destroy');

        Route::post('/subject-categories', [\App\Http\Controllers\SubjectCategoryController::class, 'store'])->name('subject-categories.store');
        Route::put('/subject-categories/{category}', [\App\Http\Controllers\SubjectCategoryController::class, 'update'])->name('subject-categories.update');
        Route::delete('/subject-categories/{category}', [\App\Http\Controllers\SubjectCategoryController::class, 'destroy'])->name('subject-categories.destroy');

        Route::post('/material-difficulty-levels', [\App\Http\Controllers\MaterialDifficultyLevelController::class, 'store'])->name('material-difficulty-levels.store');
        Route::post('/material-difficulty-levels/seed-defaults', [\App\Http\Controllers\MaterialDifficultyLevelController::class, 'seedDefaults'])->name('material-difficulty-levels.seed-defaults');
        Route::put('/material-difficulty-levels/{level}', [\App\Http\Controllers\MaterialDifficultyLevelController::class, 'update'])->name('material-difficulty-levels.update');
        Route::delete('/material-difficulty-levels/{level}', [\App\Http\Controllers\MaterialDifficultyLevelController::class, 'destroy'])->name('material-difficulty-levels.destroy');

        // Modul Pembagian Materi & Level yang Diajarkan (Akademik Berjenjang)
        Route::post('/academic/subject-topics', [\App\Http\Controllers\SubjectTopicController::class, 'store'])->name('academic.subject-topics.store');
        Route::put('/academic/subject-topics/{topic}', [\App\Http\Controllers\SubjectTopicController::class, 'update'])->name('academic.subject-topics.update');
        Route::delete('/academic/subject-topics/{topic}', [\App\Http\Controllers\SubjectTopicController::class, 'destroy'])->name('academic.subject-topics.destroy');
        Route::post('/academic/subject-topics/{topic}/seed-levels', [\App\Http\Controllers\SubjectTopicController::class, 'seedLevels'])->name('academic.subject-topics.seed-levels');

        Route::post('/academic/subject-topics/{topic}/levels', [\App\Http\Controllers\TopicLevelController::class, 'store'])->name('academic.subject-topics.levels.store');
        Route::put('/academic/topic-levels/{level}', [\App\Http\Controllers\TopicLevelController::class, 'update'])->name('academic.topic-levels.update');
        Route::delete('/academic/topic-levels/{level}', [\App\Http\Controllers\TopicLevelController::class, 'destroy'])->name('academic.topic-levels.destroy');

        Route::post('/academic/subject-topics/{topic}/modules', [\App\Http\Controllers\SubjectTopicModuleController::class, 'store'])->name('academic.subject-topics.modules.store');
        Route::put('/academic/topic-modules/{module}', [\App\Http\Controllers\SubjectTopicModuleController::class, 'update'])->name('academic.topic-modules.update');
        Route::delete('/academic/topic-modules/{module}', [\App\Http\Controllers\SubjectTopicModuleController::class, 'destroy'])->name('academic.topic-modules.destroy');

        // Modul Profiling Keahlian Guru (Multi-Mapel, Multi-Tingkatan & Level Materi)
        Route::get('/academic/teachers/{employee}/competencies', [\App\Http\Controllers\TeacherCompetencyController::class, 'show'])->name('academic.teachers.competencies.show');
        Route::put('/academic/teachers/{employee}/competencies', [\App\Http\Controllers\TeacherCompetencyController::class, 'update'])->name('academic.teachers.competencies.update');
        Route::get('/academic/teachers/match-query', [\App\Http\Controllers\TeacherCompetencyController::class, 'matchQuery'])->name('academic.teachers.match-query');
    });

    // Modul Daftar Ulang & Kenaikan Kelas (Student Re-Registration & Academic Rollover)
    Route::middleware('permission:re_registration.view|re_registration.manage|re_registration.dispensation|re_registration.assign')->group(function () {
        Route::get('/student-re-registrations', [\App\Http\Controllers\StudentReRegistrationController::class, 'index'])->name('student-re-registrations.index');
    });
    Route::middleware('permission:re_registration.manage')->group(function () {
        Route::post('/student-re-registrations/initiate', [\App\Http\Controllers\StudentReRegistrationController::class, 'initiate'])->name('student-re-registrations.initiate');
        Route::delete('/student-re-registrations/{reRegistration}/reset-class', [\App\Http\Controllers\StudentReRegistrationController::class, 'resetClass'])->name('student-re-registrations.reset-class');
    });
    Route::middleware('permission:re_registration.dispensation|re_registration.manage')->group(function () {
        Route::post('/student-re-registrations/{reRegistration}/dispensation', [\App\Http\Controllers\StudentReRegistrationController::class, 'storeDispensation'])->name('student-re-registrations.dispensation');
        Route::patch('/student-re-registrations/{reRegistration}/approve-dispensation', [\App\Http\Controllers\StudentReRegistrationController::class, 'approveDispensation'])->name('student-re-registrations.approve-dispensation');
    });
    Route::middleware('permission:re_registration.assign|re_registration.manage')->group(function () {
        Route::post('/student-re-registrations/assign-class', [\App\Http\Controllers\StudentReRegistrationController::class, 'assignClass'])->name('student-re-registrations.assign-class');
    });

    // Modul Ruang, Fasilitas Kelas & Inventaris Aset Sekolah
    Route::middleware('permission:rooms.view|rooms.manage')->group(function () {
        Route::get('/rooms', [\App\Http\Controllers\RoomController::class, 'index'])->name('rooms.index');
        Route::get('/inventories', [\App\Http\Controllers\InventoryController::class, 'index'])->name('inventories.index');
        Route::post('/inventories/loans', [\App\Http\Controllers\InventoryController::class, 'storeLoan'])->name('inventories.loans.store');
        Route::patch('/inventories/loans/{loan}/return', [\App\Http\Controllers\InventoryController::class, 'returnLoan'])->name('inventories.loans.return');
    });
    Route::middleware('permission:rooms.manage')->group(function () {
        Route::post('/rooms', [\App\Http\Controllers\RoomController::class, 'store'])->name('rooms.store');
        Route::put('/rooms/{room}', [\App\Http\Controllers\RoomController::class, 'update'])->name('rooms.update');
        Route::delete('/rooms/{room}', [\App\Http\Controllers\RoomController::class, 'destroy'])->name('rooms.destroy');

        Route::post('/inventories', [\App\Http\Controllers\InventoryController::class, 'store'])->name('inventories.store');
        Route::put('/inventories/{inventory}', [\App\Http\Controllers\InventoryController::class, 'update'])->name('inventories.update');
        Route::delete('/inventories/{inventory}', [\App\Http\Controllers\InventoryController::class, 'destroy'])->name('inventories.destroy');
        Route::post('/inventories/maintenances', [\App\Http\Controllers\InventoryController::class, 'storeMaintenance'])->name('inventories.maintenances.store');
    });

    // ----------------------------------------------------
    // GRUP 2: KEPEGAWAIAN (SDM)
    // ----------------------------------------------------
    Route::middleware('permission:staff.view|staff.manage')->group(function () {
        Route::get('/employees', [\App\Http\Controllers\EmployeeController::class, 'index'])->name('employees.index');
        Route::get('/employees/{employee}', [\App\Http\Controllers\EmployeeController::class, 'show'])->name('employees.show');
    });
    Route::middleware('permission:staff.manage')->group(function () {
        Route::get('/employees/import/template', [\App\Http\Controllers\EmployeeController::class, 'templateExcel'])->name('employees.import.template');
        Route::post('/employees/import/preview', [\App\Http\Controllers\EmployeeController::class, 'previewExcel'])->name('employees.import.preview');
        Route::post('/employees/import/sync', [\App\Http\Controllers\EmployeeController::class, 'syncExcel'])->name('employees.import.sync');
        Route::post('/employees', [\App\Http\Controllers\EmployeeController::class, 'store'])->name('employees.store');
        Route::put('/employees/{employee}', [\App\Http\Controllers\EmployeeController::class, 'update'])->name('employees.update');
        Route::delete('/employees/{employee}', [\App\Http\Controllers\EmployeeController::class, 'destroy'])->name('employees.destroy');
    });

    Route::middleware('permission:staff.attendance')->group(function () {
        Route::get('/attendances/employees', [\App\Http\Controllers\EmployeeAttendanceController::class, 'index'])->name('employee-attendances.index');
        Route::post('/attendances/employees', [\App\Http\Controllers\EmployeeAttendanceController::class, 'store'])->name('employee-attendances.store');
        Route::post('/attendances/employees/mark-all-present', [\App\Http\Controllers\EmployeeAttendanceController::class, 'markAllPresent'])->name('employee-attendances.mark-all-present');
    });

    // Pengajuan & Manajemen Cuti / Izin Staf
    Route::middleware('permission:staff.view|staff.manage|staff.attendance')->group(function () {
        Route::get('/employee-leaves', [\App\Http\Controllers\EmployeeLeaveController::class, 'index'])->name('employee-leaves.index');
        Route::post('/employee-leaves', [\App\Http\Controllers\EmployeeLeaveController::class, 'store'])->name('employee-leaves.store');
        Route::patch('/employee-leaves/{employeeLeave}/cancel', [\App\Http\Controllers\EmployeeLeaveController::class, 'cancel'])->name('employee-leaves.cancel');
    });
    Route::middleware('permission:staff.manage|staff.attendance|approvals.manage')->group(function () {
        Route::patch('/employee-leaves/{employeeLeave}/approve', [\App\Http\Controllers\EmployeeLeaveController::class, 'approve'])->name('employee-leaves.approve');
        Route::patch('/employee-leaves/{employeeLeave}/reject', [\App\Http\Controllers\EmployeeLeaveController::class, 'reject'])->name('employee-leaves.reject');
    });

    // Penugasan Guru & Jadwal Pelajaran
    Route::middleware('permission:schedules.view|schedules.manage|staff.manage')->group(function () {
        Route::get('/schedules', [\App\Http\Controllers\ScheduleController::class, 'index'])->name('schedules.index');
    });
    Route::middleware('permission:schedules.manage|staff.manage')->group(function () {
        Route::post('/schedules', [\App\Http\Controllers\ScheduleController::class, 'store'])->name('schedules.store');
        Route::put('/schedules/{schedule}', [\App\Http\Controllers\ScheduleController::class, 'update'])->name('schedules.update');
        Route::delete('/schedules/{schedule}', [\App\Http\Controllers\ScheduleController::class, 'destroy'])->name('schedules.destroy');
        Route::post('/schedules/classes/{schoolClass}/assign-homeroom', [\App\Http\Controllers\ScheduleController::class, 'assignHomeroom'])->name('schedules.assign-homeroom');
        Route::post('/schedules/teachers/{employee}/assign-homerooms', [\App\Http\Controllers\ScheduleController::class, 'assignTeacherHomerooms'])->name('schedules.assign-teacher-homerooms');
        Route::post('/schedules/teachers/{employee}/assign-subjects', [\App\Http\Controllers\ScheduleController::class, 'assignSubjects'])->name('schedules.assign-subjects');
        Route::post('/schedules/jp-settings', [\App\Http\Controllers\ScheduleController::class, 'updateJpSettings'])->name('schedules.jp-settings');
    });

    // Rencana Topik Mengajar Mingguan & Ruang Mengajar ("Buka Kelas") Guru
    Route::middleware('permission:schedules.view|schedules.manage|attendance.manage|grades.manage|staff.manage')->group(function () {
        Route::get('/teaching-sessions/{schedule}', [\App\Http\Controllers\TeachingSessionController::class, 'show'])->name('teaching-sessions.show');
        Route::get('/teaching-sessions/{schedule}/journal', [\App\Http\Controllers\TeachingSessionController::class, 'journal'])->name('teaching-sessions.journal');
        Route::post('/schedule-weekly-topics', [\App\Http\Controllers\ScheduleWeeklyTopicController::class, 'upsert'])->name('schedule-weekly-topics.upsert');
        Route::post('/schedule-weekly-topics/auto-fill', [\App\Http\Controllers\ScheduleWeeklyTopicController::class, 'autoFill'])->name('schedule-weekly-topics.auto-fill');
        Route::delete('/schedule-weekly-topics/{weeklyTopic}', [\App\Http\Controllers\ScheduleWeeklyTopicController::class, 'destroy'])->name('schedule-weekly-topics.destroy');
    });

    // Pusat Persiapan Pembelajaran (Guru, Wali Kelas, Jadwal, dan Kelas Murid)
    Route::middleware('permission:schedules.view|schedules.manage|academic.manage|staff.manage')->group(function () {
        Route::get('/learning-preparation', [\App\Http\Controllers\LearningPreparationController::class, 'index'])->name('learning-preparation.index');
        Route::get('/classes', [\App\Http\Controllers\SchoolClassController::class, 'index'])->name('classes.index');
        Route::get('/exam-schedules', [\App\Http\Controllers\ExamScheduleController::class, 'index'])->name('exam-schedules.index');
    });
    Route::middleware('permission:schedules.manage|academic.manage|staff.manage')->group(function () {
        Route::post('/exam-schedules/types', [\App\Http\Controllers\ExamScheduleController::class, 'storeType'])->name('exam-schedules.types.store');
        Route::put('/exam-schedules/types/{examType}', [\App\Http\Controllers\ExamScheduleController::class, 'updateType'])->name('exam-schedules.types.update');
        Route::delete('/exam-schedules/types/{examType}', [\App\Http\Controllers\ExamScheduleController::class, 'destroyType'])->name('exam-schedules.types.destroy');
        Route::post('/exam-schedules', [\App\Http\Controllers\ExamScheduleController::class, 'store'])->name('exam-schedules.store');
        Route::put('/exam-schedules/{examSchedule}', [\App\Http\Controllers\ExamScheduleController::class, 'update'])->name('exam-schedules.update');
        Route::delete('/exam-schedules/{examSchedule}', [\App\Http\Controllers\ExamScheduleController::class, 'destroy'])->name('exam-schedules.destroy');
        Route::post('/exam-schedules/{examSchedule}/sync-participants', [\App\Http\Controllers\ExamScheduleController::class, 'syncParticipants'])->name('exam-schedules.sync-participants');
        Route::post('/exam-schedules/participants/{participant}/dispensation', [\App\Http\Controllers\ExamScheduleController::class, 'grantDispensation'])->name('exam-schedules.participants.dispensation');
        Route::delete('/exam-schedules/participants/{participant}/dispensation', [\App\Http\Controllers\ExamScheduleController::class, 'revokeDispensation'])->name('exam-schedules.participants.revoke-dispensation');
    });
    Route::middleware('permission:schedules.view|schedules.manage|attendance.manage|academic.manage|staff.manage')->group(function () {
        Route::post('/exam-schedules/{examSchedule}/attendance', [\App\Http\Controllers\ExamScheduleController::class, 'updateAttendance'])->name('exam-schedules.attendance');
    });
    Route::middleware('permission:schedules.manage|academic.manage|students.manage|staff.manage')->group(function () {
        Route::post('/learning-preparation/assign-students', [\App\Http\Controllers\LearningPreparationController::class, 'assignStudentsToClass'])->name('learning-preparation.assign-students');
    });
    Route::middleware('permission:academic.manage|classes.subjects.manage|governance.operations')->group(function () {
        Route::post('/academic/classes/{class}/subjects/sync', [SchoolClassController::class, 'syncSubjects'])->name('academic.classes.subjects.sync');
        Route::post('/academic/classes/{class}/subjects/autofill', [SchoolClassController::class, 'autofillSubjects'])->name('academic.classes.subjects.autofill');
    });

    // HS Curriculum & Action (Pemetaan Belajar Siswa untuk Wali Kelas & TU)
    Route::middleware('permission:hs_curriculum.manage')->group(function () {
        Route::get('/hs-curriculum', [\App\Http\Controllers\HsCurriculumController::class, 'index'])->name('hs-curriculum.index');
        Route::put('/hs-curriculum/students/{student}', [\App\Http\Controllers\HsCurriculumController::class, 'syncStudent'])->name('hs-curriculum.students.sync');
        Route::put('/hs-curriculum/students/{student}/action', [\App\Http\Controllers\HsCurriculumController::class, 'syncStudentAction'])->name('hs-curriculum.students.action.sync');
        Route::put('/hs-curriculum/classes/{schoolClass}/default', [\App\Http\Controllers\HsCurriculumController::class, 'syncClassDefault'])->name('hs-curriculum.classes.default.sync');
    });

    // ----------------------------------------------------
    // GRUP 3: KESISWAAN & PENILAIAN (SIS)
    // ----------------------------------------------------
    Route::model('transfer', \App\Models\StudentBranchTransfer::class);

    Route::middleware('permission:students.view|students.manage')->group(function () {
        Route::get('/api/students/search', function (\Illuminate\Http\Request $request) {
            $q = $request->query('q', '');
            $students = \App\Models\Student::with(['branch', 'currentClass'])
                ->where('status', 'aktif')
                ->where(function ($query) use ($q) {
                    $query->where('name', 'like', "%{$q}%")
                        ->orWhere('nisn', 'like', "%{$q}%")
                        ->orWhere('nis', 'like', "%{$q}%");
                })
                ->limit(10)
                ->get();

            return response()->json(['students' => $students]);
        })->name('api.students.search');
        Route::get('/students/branch-transfers', [\App\Http\Controllers\StudentBranchTransferController::class, 'index'])->name('student-branch-transfers.index');
        Route::resource('students', \App\Http\Controllers\StudentController::class)->only(['index', 'show']);
        Route::get('/student-cards', [\App\Http\Controllers\StudentCardController::class, 'index'])->name('student-cards.index');
        Route::get('/student-cards/batch-print', [\App\Http\Controllers\StudentCardController::class, 'printBatch'])->name('student-cards.print-batch');
        Route::get('/student-cards/{student}/print', [\App\Http\Controllers\StudentCardController::class, 'printSingle'])->name('student-cards.print-single');
    });
    Route::middleware('permission:students.manage')->group(function () {
        Route::get('/students/import/template', [\App\Http\Controllers\StudentController::class, 'downloadExcelTemplate'])->name('students.import.template');
        Route::post('/students/import/preview', [\App\Http\Controllers\StudentController::class, 'previewExcel'])->name('students.import.preview');
        Route::post('/students/import/sync', [\App\Http\Controllers\StudentController::class, 'syncExcel'])->name('students.import.sync');
        Route::resource('students', \App\Http\Controllers\StudentController::class)->only(['store', 'update', 'destroy']);
        Route::get('/students/{student}/mastery-progress', [\App\Http\Controllers\StudentMasteryProgressController::class, 'show'])->name('students.mastery-progress.show');
        Route::post('/students/{student}/mastery-progress', [\App\Http\Controllers\StudentMasteryProgressController::class, 'update'])->name('students.mastery-progress.update');
        Route::post('/students/{student}/subject-enrollments', [\App\Http\Controllers\StudentController::class, 'storeSubjectEnrollment'])->name('students.subject-enrollments.store');
        Route::delete('/students/{student}/subject-enrollments/{enrollment}', [\App\Http\Controllers\StudentController::class, 'destroySubjectEnrollment'])->name('students.subject-enrollments.destroy');
        Route::post('/students/branch-transfers', [\App\Http\Controllers\StudentBranchTransferController::class, 'store'])->name('student-branch-transfers.store');
        Route::post('/students/branch-transfers/{transfer}/approve-origin', [\App\Http\Controllers\StudentBranchTransferController::class, 'approveOrigin'])->name('student-branch-transfers.approve-origin');
        Route::post('/students/branch-transfers/{transfer}/approve-destination', [\App\Http\Controllers\StudentBranchTransferController::class, 'approveDestination'])->name('student-branch-transfers.approve-destination');
        Route::post('/students/branch-transfers/{transfer}/approve-central', [\App\Http\Controllers\StudentBranchTransferController::class, 'approveCentral'])->name('student-branch-transfers.approve-central');
        Route::post('/students/branch-transfers/{transfer}/reject', [\App\Http\Controllers\StudentBranchTransferController::class, 'reject'])->name('student-branch-transfers.reject');
        Route::post('/students/branch-transfers/{transfer}/cancel', [\App\Http\Controllers\StudentBranchTransferController::class, 'cancel'])->name('student-branch-transfers.cancel');
    });

    // ----------------------------------------------------
    // GRUP 3B: PENDAFTARAN & ADMISI (admissions.view|admissions.manage)
    // ----------------------------------------------------
    Route::middleware('permission:admissions.view|admissions.manage')->group(function () {
        Route::get('/candidates', [\App\Http\Controllers\CandidateStudentController::class, 'index'])->name('candidates.index');
        Route::get('/candidates/{source}/{id}', [\App\Http\Controllers\CandidateStudentController::class, 'show'])->name('candidates.show');
        Route::get('/admissions', [\App\Http\Controllers\AdmissionController::class, 'index'])->name('admissions.index');
        Route::get('/trial-classes', [\App\Http\Controllers\TrialClassController::class, 'index'])->name('trial-classes.index');
        Route::get('/trial-classes/offers/{offer}/print', [\App\Http\Controllers\TrialClassController::class, 'printOffer'])->name('trial-classes.offers.print');
        Route::get('/trial-classes/offers/{offer}/print-contract', [\App\Http\Controllers\TrialClassController::class, 'printContract'])->name('trial-classes.offers.print-contract');
    });

    // Akses Lembar Observasi & Diagnostik Trial Class untuk Admisi dan Guru Pengampu
    Route::middleware('role_or_permission:admissions.view|admissions.manage|Guru|Guru Wali Kelas|Guru Mata Pelajaran|Guru Support')->group(function () {
        Route::get('/trial-classes/{trialClass}', [\App\Http\Controllers\TrialClassController::class, 'show'])->name('trial-classes.show');
        Route::get('/trial-classes/{trialClass}/print-observation', [\App\Http\Controllers\TrialClassController::class, 'printObservation'])->name('trial-classes.print-observation');
    });

    Route::middleware('role_or_permission:admissions.manage|Guru|Guru Wali Kelas|Guru Mata Pelajaran|Guru Support')->group(function () {
        Route::patch('/trial-classes/{trialClass}/feedback', [\App\Http\Controllers\TrialClassController::class, 'feedback'])->name('trial-classes.feedback');
        Route::get('/trial-classes/{trialClass}/diagnostics', [\App\Http\Controllers\TrialClassDiagnosticController::class, 'show'])->name('trial-classes.diagnostics.show');
        Route::post('/trial-classes/{trialClass}/diagnostics', [\App\Http\Controllers\TrialClassDiagnosticController::class, 'store'])->name('trial-classes.diagnostics.store');
        Route::post('/trial-classes/{trialClass}/select-teacher', [\App\Http\Controllers\TrialClassDiagnosticController::class, 'selectTeacher'])->name('trial-classes.select-teacher');
        Route::post('/trial-classes/{trialClass}/scan-observation', [\App\Http\Controllers\TrialClassController::class, 'scanObservation'])->name('trial-classes.scan-observation');
        Route::post('/trial-classes/{trialClass}/parse-voice-academic', [\App\Http\Controllers\TrialClassController::class, 'parseVoiceAcademic'])->name('trial-classes.parse-voice-academic');
        Route::post('/trial-classes/{trialClass}/observation-and-diagnostics', [\App\Http\Controllers\TrialClassController::class, 'storeObservationAndDiagnostics'])->name('trial-classes.observation-and-diagnostics.store');
    });
    Route::middleware('permission:admissions.manage')->group(function () {
        Route::post('/admissions/batches', [\App\Http\Controllers\AdmissionController::class, 'storeBatch'])->name('admissions.batches.store');
        Route::put('/admissions/batches/{batch}', [\App\Http\Controllers\AdmissionController::class, 'updateBatch'])->name('admissions.batches.update');
        Route::patch('/admissions/batches/{batch}/toggle', [\App\Http\Controllers\AdmissionController::class, 'toggleBatch'])->name('admissions.batches.toggle');
        Route::patch('/admissions/{application}/status', [\App\Http\Controllers\AdmissionController::class, 'updateStatus'])->name('admissions.status');
        Route::post('/admissions/{application}/convert', [\App\Http\Controllers\AdmissionController::class, 'convertToStudent'])->name('admissions.convert');
        Route::delete('/admissions/{application}', [\App\Http\Controllers\AdmissionController::class, 'destroy'])->name('admissions.destroy');

        // Trial Class & Admissions Pipeline
        Route::post('/trial-classes', [\App\Http\Controllers\TrialClassController::class, 'store'])->name('trial-classes.store');
        Route::put('/trial-classes/{trialClass}', [\App\Http\Controllers\TrialClassController::class, 'update'])->name('trial-classes.update');
        Route::post('/trial-classes/inquiries', [\App\Http\Controllers\TrialClassController::class, 'storeInquiry'])->name('trial-classes.inquiries.store');
        Route::patch('/trial-classes/{trialClass}/complete-inquiry', [\App\Http\Controllers\TrialClassController::class, 'completeInquiry'])->name('trial-classes.inquiries.complete');
        Route::patch('/trial-classes/{trialClass}/schedule', [\App\Http\Controllers\TrialClassController::class, 'schedule'])->name('trial-classes.schedule');
        Route::post('/trial-classes/{trialClass}/offer', [\App\Http\Controllers\TrialClassController::class, 'createOffer'])->name('trial-classes.offer');
        Route::put('/trial-classes/offers/{offer}/negotiate', [\App\Http\Controllers\TrialClassController::class, 'negotiate'])->name('trial-classes.offers.negotiate');
        Route::post('/trial-classes/offers/{offer}/verify-payment', [\App\Http\Controllers\TrialClassController::class, 'verifyPayment'])->name('trial-classes.offers.verify-payment');
        Route::post('/trial-classes/offers/{offer}/agree-deal', [\App\Http\Controllers\TrialClassController::class, 'agreeDeal'])->name('trial-classes.offers.agree-deal');
        Route::post('/trial-classes/offers/{offer}/convert-deal', [\App\Http\Controllers\TrialClassController::class, 'convertDeal'])->name('trial-classes.offers.convert-deal');
        Route::post('/trial-classes/offers/{offer}/upload-student-contract', [\App\Http\Controllers\TrialClassController::class, 'uploadStudentContract'])->name('trial-classes.offers.upload-student-contract');

        // Kustomisasi Master Aspek Pengamatan Observasi Trial Class
        Route::get('/trial-class-aspects', [\App\Http\Controllers\TrialClassController::class, 'getAspectSettings'])->name('trial-class-aspects.index');
        Route::post('/trial-class-aspects', [\App\Http\Controllers\TrialClassController::class, 'saveAspectSetting'])->name('trial-class-aspects.store');
        Route::put('/trial-class-aspects/{aspect}', [\App\Http\Controllers\TrialClassController::class, 'updateAspectSetting'])->name('trial-class-aspects.update');
        Route::delete('/trial-class-aspects/{aspect}', [\App\Http\Controllers\TrialClassController::class, 'deleteAspectSetting'])->name('trial-class-aspects.destroy');
    });

    Route::middleware('permission:attendance.manage')->group(function () {
        Route::get('/attendances/students', [\App\Http\Controllers\StudentAttendanceController::class, 'index'])->name('student-attendances.index');
        Route::post('/attendances/students/bulk', [\App\Http\Controllers\StudentAttendanceController::class, 'bulkStore'])->name('student-attendances.bulk');
        Route::post('/attendances/students/mark-all-present', [\App\Http\Controllers\StudentAttendanceController::class, 'markAllPresent'])->name('student-attendances.mark-all-present');
        Route::post('/attendances/students/scan-qr', [\App\Http\Controllers\StudentAttendanceController::class, 'scanQr'])->name('student-attendances.scan-qr');
    });

    // Jurnal Mengajar Terstruktur & Evaluasi Progres Siswa Berbasis Suara (Speech-to-Text)
    Route::middleware('permission:attendance.manage|grades.manage')->group(function () {
        Route::get('/teaching-journals', [\App\Http\Controllers\TeachingJournalController::class, 'index'])->name('teaching-journals.index');
        Route::post('/teaching-journals', [\App\Http\Controllers\TeachingJournalController::class, 'store'])->name('teaching-journals.store');
        Route::post('/teaching-journals/parse-narrative', [\App\Http\Controllers\TeachingJournalController::class, 'parseNarrative'])->name('teaching-journals.parse-narrative');
        Route::post('/teaching-journals/clean-voice', [\App\Http\Controllers\TeachingJournalController::class, 'cleanVoice'])->name('teaching-journals.clean-voice');
        Route::delete('/teaching-journals/{teachingJournal}', [\App\Http\Controllers\TeachingJournalController::class, 'destroy'])->name('teaching-journals.destroy');

        // Pengelolaan Poin Evaluasi Siswa oleh Admin / Kurikulum
        Route::post('/evaluation-criteria', [\App\Http\Controllers\EvaluationCriterionController::class, 'store'])->name('evaluation-criteria.store');
        Route::put('/evaluation-criteria/{criterion}', [\App\Http\Controllers\EvaluationCriterionController::class, 'update'])->name('evaluation-criteria.update');
        Route::delete('/evaluation-criteria/{criterion}', [\App\Http\Controllers\EvaluationCriterionController::class, 'destroy'])->name('evaluation-criteria.destroy');
    });

    // Perizinan & Sakit Siswa
    Route::middleware('permission:students.view|students.manage|attendance.manage|parent_portal.access|student_portal.access')->group(function () {
        Route::get('/student-leaves', [\App\Http\Controllers\StudentLeaveController::class, 'index'])->name('student-leaves.index');
        Route::post('/student-leaves', [\App\Http\Controllers\StudentLeaveController::class, 'store'])->name('student-leaves.store');
        Route::patch('/student-leaves/{studentLeave}/approve', [\App\Http\Controllers\StudentLeaveController::class, 'approve'])->name('student-leaves.approve');
        Route::patch('/student-leaves/{studentLeave}/reject', [\App\Http\Controllers\StudentLeaveController::class, 'reject'])->name('student-leaves.reject');
        Route::patch('/student-leaves/{studentLeave}/cancel', [\App\Http\Controllers\StudentLeaveController::class, 'cancel'])->name('student-leaves.cancel');
    });

    Route::middleware('permission:grades.manage')->group(function () {
        Route::get('/gradebook', [\App\Http\Controllers\GradebookController::class, 'index'])->name('gradebook.index');
        Route::post('/gradebook/assessments', [\App\Http\Controllers\GradebookController::class, 'storeAssessment'])->name('gradebook.assessments.store');
        Route::put('/gradebook/assessments/{assessment}', [\App\Http\Controllers\GradebookController::class, 'updateAssessment'])->name('gradebook.assessments.update');
        Route::delete('/gradebook/assessments/{assessment}', [\App\Http\Controllers\GradebookController::class, 'destroyAssessment'])->name('gradebook.assessments.destroy');
        Route::post('/gradebook/assessments/{assessment}/grades', [\App\Http\Controllers\GradebookController::class, 'updateGrades'])->name('gradebook.grades.update');
        Route::post('/gradebook/assessments/{assessment}/sync-attendance', [\App\Http\Controllers\GradebookController::class, 'syncAttendance'])->name('gradebook.assessments.sync-attendance');
    });

    Route::middleware('permission:report_cards.generate')->group(function () {
        Route::get('/report-cards', [\App\Http\Controllers\ReportCardController::class, 'index'])->name('report-cards.index');
        Route::get('/report-cards/subject-grades', [\App\Http\Controllers\ReportCardController::class, 'getSubjectGrades'])->name('report-cards.subject-grades');
        Route::post('/report-cards/subject-grades', [\App\Http\Controllers\ReportCardController::class, 'batchSaveSubjectGrades'])->name('report-cards.batch-save-subject-grades');
        Route::post('/report-cards/settings', [\App\Http\Controllers\ReportCardController::class, 'saveSettings'])->name('report-cards.settings');
        Route::post('/report-cards/save-notes', [\App\Http\Controllers\ReportCardController::class, 'saveNotes'])->name('report-cards.save-notes');
        Route::post('/report-cards/{student}/lock-snapshot', [\App\Http\Controllers\ReportCardController::class, 'lockSnapshot'])->name('report-cards.lock-snapshot');
        Route::get('/report-cards/{student}', [\App\Http\Controllers\ReportCardController::class, 'show'])->name('report-cards.show');
    });

    Route::middleware('permission:counseling.manage')->group(function () {
        Route::get('/counseling', [\App\Http\Controllers\CounselingRecordController::class, 'index'])->name('counseling.index');
        Route::post('/counseling', [\App\Http\Controllers\CounselingRecordController::class, 'store'])->name('counseling.store');
        Route::put('/counseling/{counselingRecord}', [\App\Http\Controllers\CounselingRecordController::class, 'update'])->name('counseling.update');
        Route::delete('/counseling/{counselingRecord}', [\App\Http\Controllers\CounselingRecordController::class, 'destroy'])->name('counseling.destroy');
    });

    // Modul Ekstrakurikuler & Klub Minat Bakat (termasuk akses Mitra Les)
    Route::middleware('permission:students.view|students.manage|attendance.manage|grades.manage|student_portal.access|partner.portal')->group(function () {
        Route::get('/extracurriculars', [\App\Http\Controllers\ExtracurricularController::class, 'index'])->name('extracurriculars.index');
    });
    Route::middleware('permission:academic.manage|students.manage|attendance.manage|grades.manage|partner.attendance')->group(function () {
        Route::post('/extracurriculars', [\App\Http\Controllers\ExtracurricularController::class, 'store'])->name('extracurriculars.store');
        Route::put('/extracurriculars/{extracurricular}', [\App\Http\Controllers\ExtracurricularController::class, 'update'])->name('extracurriculars.update');
        Route::delete('/extracurriculars/{extracurricular}', [\App\Http\Controllers\ExtracurricularController::class, 'destroy'])->name('extracurriculars.destroy');
        Route::post('/extracurriculars/{extracurricular}/members', [\App\Http\Controllers\ExtracurricularController::class, 'storeMember'])->name('extracurriculars.members.store');
        Route::delete('/extracurriculars/members/{member}', [\App\Http\Controllers\ExtracurricularController::class, 'destroyMember'])->name('extracurriculars.members.destroy');
        Route::patch('/extracurriculars/members/{member}/evaluate', [\App\Http\Controllers\ExtracurricularController::class, 'evaluateMember'])->name('extracurriculars.members.evaluate');
        Route::post('/extracurriculars/{extracurricular}/attendances', [\App\Http\Controllers\ExtracurricularController::class, 'storeAttendance'])->name('extracurriculars.attendances.store');
    });

    // Modul Perpustakaan & Sumber Belajar (E-Library)
    Route::middleware('permission:lms.materials.view|rooms.view|students.view|student_portal.access')->group(function () {
        Route::get('/library', [\App\Http\Controllers\LibraryController::class, 'index'])->name('library.index');
        Route::get('/library/books/{libraryBook}/ebook', [\App\Http\Controllers\LibraryController::class, 'streamEbook'])->name('library.books.ebook');
    });
    Route::middleware('permission:lms.materials.manage|rooms.manage|students.manage')->group(function () {
        Route::post('/library/books', [\App\Http\Controllers\LibraryController::class, 'storeBook'])->name('library.books.store');
        Route::put('/library/books/{libraryBook}', [\App\Http\Controllers\LibraryController::class, 'updateBook'])->name('library.books.update');
        Route::delete('/library/books/{libraryBook}', [\App\Http\Controllers\LibraryController::class, 'destroyBook'])->name('library.books.destroy');
        Route::post('/library/loans', [\App\Http\Controllers\LibraryController::class, 'storeLoan'])->name('library.loans.store');
        Route::patch('/library/loans/{libraryLoan}/return', [\App\Http\Controllers\LibraryController::class, 'returnLoan'])->name('library.loans.return');
    });

    // ----------------------------------------------------
    // GRUP 4: E-LEARNING & LMS (Siswa & Guru)
    // ----------------------------------------------------
    // Materi Ajar
    Route::middleware('permission:lms.materials.view')->group(function () {
        Route::get('/learning-materials', [\App\Http\Controllers\LearningMaterialController::class, 'index'])->name('learning-materials.index');
        Route::get('/learning-materials/lkpd/{lkpd}/download', [\App\Http\Controllers\LearningLkpdController::class, 'download'])->name('learning-materials.lkpd.download');
        Route::get('/learning-materials/lkpd/{lkpd}/preview', [\App\Http\Controllers\LearningLkpdController::class, 'previewFile'])->name('learning-materials.lkpd.preview');
        Route::get('/learning-materials/lkpd/{lkpd}/print', [\App\Http\Controllers\LearningLkpdController::class, 'print'])->name('learning-materials.lkpd.print');
        Route::get('/learning-materials/{learningMaterial}', [\App\Http\Controllers\LearningMaterialController::class, 'show'])->name('learning-materials.show');
        Route::get('/learning-materials/{learningMaterial}/download', [\App\Http\Controllers\LearningMaterialController::class, 'download'])->name('learning-materials.download');
    });
    Route::middleware('permission:lms.materials.manage')->group(function () {
        Route::post('/learning-materials/lkpd', [\App\Http\Controllers\LearningLkpdController::class, 'store'])->name('learning-materials.lkpd.store');
        Route::put('/learning-materials/lkpd/{lkpd}', [\App\Http\Controllers\LearningLkpdController::class, 'update'])->name('learning-materials.lkpd.update');
        Route::delete('/learning-materials/lkpd/{lkpd}', [\App\Http\Controllers\LearningLkpdController::class, 'destroy'])->name('learning-materials.lkpd.destroy');
        Route::post('/learning-materials', [\App\Http\Controllers\LearningMaterialController::class, 'store'])->name('learning-materials.store');
        Route::put('/learning-materials/{learningMaterial}', [\App\Http\Controllers\LearningMaterialController::class, 'update'])->name('learning-materials.update');
        Route::delete('/learning-materials/{learningMaterial}', [\App\Http\Controllers\LearningMaterialController::class, 'destroy'])->name('learning-materials.destroy');

        // Sub-materi / Item Level Kesulitan
        Route::post('/learning-materials/{learningMaterial}/items', [\App\Http\Controllers\LearningMaterialItemController::class, 'store'])->name('learning-materials.items.store');
        Route::put('/learning-material-items/{item}', [\App\Http\Controllers\LearningMaterialItemController::class, 'update'])->name('learning-material-items.update');
        Route::delete('/learning-material-items/{item}', [\App\Http\Controllers\LearningMaterialItemController::class, 'destroy'])->name('learning-material-items.destroy');
    });

    // Tugas Siswa & Penilaian
    Route::middleware('permission:lms.assignments.manage|lms.assignments.grade|student_portal.access')->group(function () {
        Route::get('/assignments', [\App\Http\Controllers\AssignmentController::class, 'index'])->name('assignments.index');
        Route::get('/assignments/{assignment}', [\App\Http\Controllers\AssignmentController::class, 'show'])->name('assignments.show');
        Route::post('/assignments/{assignment}/submit', [\App\Http\Controllers\AssignmentController::class, 'submit'])->name('assignments.submit');
        Route::get('/assignments/submissions/{submission}/download', [\App\Http\Controllers\AssignmentController::class, 'downloadSubmission'])->name('assignments.download-submission');
    });
    Route::middleware('permission:lms.assignments.manage')->group(function () {
        Route::post('/assignments', [\App\Http\Controllers\AssignmentController::class, 'store'])->name('assignments.store');
        Route::put('/assignments/{assignment}', [\App\Http\Controllers\AssignmentController::class, 'update'])->name('assignments.update');
        Route::delete('/assignments/{assignment}', [\App\Http\Controllers\AssignmentController::class, 'destroy'])->name('assignments.destroy');
    });
    Route::middleware('permission:lms.assignments.grade')->group(function () {
        Route::post('/assignments/submissions/{submission}/grade', [\App\Http\Controllers\AssignmentController::class, 'gradeSubmission'])->name('assignments.submissions.grade');
    });

    // Ujian Daring CBT (Computer-Based Test)
    Route::middleware('permission:lms.assignments.manage|lms.assignments.grade|grades.manage|student_portal.access')->group(function () {
        Route::get('/cbt', [\App\Http\Controllers\CbtController::class, 'index'])->name('cbt.index');
        Route::post('/cbt/exams/{exam}/start', [\App\Http\Controllers\CbtController::class, 'startExam'])->name('cbt.exams.start');
        Route::get('/cbt/attempts/{attempt}/take', [\App\Http\Controllers\CbtController::class, 'takeExam'])->name('cbt.attempts.take');
        Route::post('/cbt/attempts/{attempt}/submit', [\App\Http\Controllers\CbtController::class, 'submitAttempt'])->name('cbt.attempts.submit');
        Route::post('/cbt/attempts/{attempt}/save-answer', [\App\Http\Controllers\CbtController::class, 'saveAnswer'])->name('cbt.attempts.save-answer');
        Route::post('/cbt/attempts/{attempt}/violation', [\App\Http\Controllers\CbtController::class, 'logViolation'])->name('cbt.attempts.violation');
    });
    Route::middleware('permission:lms.assignments.manage|lms.assignments.grade|grades.manage')->group(function () {
        Route::post('/cbt/exams', [\App\Http\Controllers\CbtController::class, 'storeExam'])->name('cbt.exams.store');
        Route::put('/cbt/exams/{exam}', [\App\Http\Controllers\CbtController::class, 'updateExam'])->name('cbt.exams.update');
        Route::delete('/cbt/exams/{exam}', [\App\Http\Controllers\CbtController::class, 'destroyExam'])->name('cbt.exams.destroy');
        Route::post('/cbt/exams/{exam}/questions', [\App\Http\Controllers\CbtController::class, 'storeQuestion'])->name('cbt.questions.store');
        Route::delete('/cbt/questions/{question}', [\App\Http\Controllers\CbtController::class, 'destroyQuestion'])->name('cbt.questions.destroy');
        Route::post('/cbt/attempts/{attempt}/grade-essay', [\App\Http\Controllers\CbtController::class, 'gradeEssay'])->name('cbt.attempts.grade-essay');
        Route::post('/cbt/exams/{exam}/sync-gradebook', [\App\Http\Controllers\CbtController::class, 'syncGradebook'])->name('cbt.exams.sync-gradebook');
    });

    // Jalur Belajar Mandiri
    Route::middleware('permission:lms.self_paced.manage|student_portal.access')->group(function () {
        Route::get('/courses', [\App\Http\Controllers\SelfPacedCourseController::class, 'index'])->name('courses.index');
        Route::get('/courses/{course}', [\App\Http\Controllers\SelfPacedCourseController::class, 'show'])->name('courses.show');
        Route::post('/courses/topics/{topic}/progress', [\App\Http\Controllers\SelfPacedCourseController::class, 'toggleProgress'])->name('courses.topics.progress');
    });
    Route::middleware('permission:lms.self_paced.manage')->group(function () {
        Route::post('/courses', [\App\Http\Controllers\SelfPacedCourseController::class, 'store'])->name('courses.store');
        Route::put('/courses/{course}', [\App\Http\Controllers\SelfPacedCourseController::class, 'update'])->name('courses.update');
        Route::delete('/courses/{course}', [\App\Http\Controllers\SelfPacedCourseController::class, 'destroy'])->name('courses.destroy');
        Route::post('/courses/{course}/topics', [\App\Http\Controllers\SelfPacedCourseController::class, 'storeTopic'])->name('courses.topics.store');
        Route::put('/courses/topics/{topic}', [\App\Http\Controllers\SelfPacedCourseController::class, 'updateTopic'])->name('courses.topics.update');
        Route::delete('/courses/topics/{topic}', [\App\Http\Controllers\SelfPacedCourseController::class, 'destroyTopic'])->name('courses.topics.destroy');
    });

    // IEP (Individualized Education Plan)
    Route::middleware('permission:lms.iep.manage')->group(function () {
        Route::get('/ieps', [\App\Http\Controllers\IepController::class, 'index'])->name('ieps.index');
        Route::post('/ieps', [\App\Http\Controllers\IepController::class, 'store'])->name('ieps.store');
        Route::get('/ieps/{iep}', [\App\Http\Controllers\IepController::class, 'show'])->name('ieps.show');
        Route::put('/ieps/{iep}', [\App\Http\Controllers\IepController::class, 'update'])->name('ieps.update');
        Route::delete('/ieps/{iep}', [\App\Http\Controllers\IepController::class, 'destroy'])->name('ieps.destroy');
        Route::post('/ieps/{iep}/goals', [\App\Http\Controllers\IepController::class, 'storeGoal'])->name('ieps.goals.store');
        Route::put('/ieps/goals/{goal}', [\App\Http\Controllers\IepController::class, 'updateGoal'])->name('ieps.goals.update');
        Route::delete('/ieps/goals/{goal}', [\App\Http\Controllers\IepController::class, 'destroyGoal'])->name('ieps.goals.destroy');
    });

    // Portofolio Siswa
    Route::middleware('permission:lms.portfolio.manage|student_portal.access')->group(function () {
        Route::get('/portfolios', [\App\Http\Controllers\StudentPortfolioController::class, 'index'])->name('portfolios.index');
        Route::post('/portfolios', [\App\Http\Controllers\StudentPortfolioController::class, 'store'])->name('portfolios.store');
        Route::get('/portfolios/{portfolio}', [\App\Http\Controllers\StudentPortfolioController::class, 'show'])->name('portfolios.show');
        Route::put('/portfolios/{portfolio}', [\App\Http\Controllers\StudentPortfolioController::class, 'update'])->name('portfolios.update');
        Route::delete('/portfolios/{portfolio}', [\App\Http\Controllers\StudentPortfolioController::class, 'destroy'])->name('portfolios.destroy');
    });
    Route::middleware('permission:lms.portfolio.manage')->group(function () {
        Route::post('/portfolios/{portfolio}/review', [\App\Http\Controllers\StudentPortfolioController::class, 'review'])->name('portfolios.review');
    });

    // Mentoring 1-on-1
    Route::middleware('permission:lms.mentoring.manage|student_portal.access')->group(function () {
        Route::get('/mentoring-sessions', [\App\Http\Controllers\MentoringSessionController::class, 'index'])->name('mentoring.index');
        Route::get('/mentoring-sessions/{mentoringSession}', [\App\Http\Controllers\MentoringSessionController::class, 'show'])->name('mentoring.show');
    });
    Route::middleware('permission:lms.mentoring.manage')->group(function () {
        Route::post('/mentoring-sessions', [\App\Http\Controllers\MentoringSessionController::class, 'store'])->name('mentoring.store');
        Route::put('/mentoring-sessions/{mentoringSession}', [\App\Http\Controllers\MentoringSessionController::class, 'update'])->name('mentoring.update');
        Route::delete('/mentoring-sessions/{mentoringSession}', [\App\Http\Controllers\MentoringSessionController::class, 'destroy'])->name('mentoring.destroy');
        Route::post('/mentoring-sessions/{mentoringSession}/notes', [\App\Http\Controllers\MentoringSessionController::class, 'saveNotes'])->name('mentoring.notes.save');
    });

    // ----------------------------------------------------
    // GRUP 5: KEUANGAN & BILLING
    // ----------------------------------------------------
    Route::middleware('permission:fees.manage')->group(function () {
        // Master Komponen Penawaran Biaya Pendidikan / Trial Class
        Route::get('/admission-fee-components', [\App\Http\Controllers\AdmissionFeeComponentController::class, 'index'])->name('admission-fee-components.index');
        Route::post('/admission-fee-components', [\App\Http\Controllers\AdmissionFeeComponentController::class, 'store'])->name('admission-fee-components.store');
        Route::put('/admission-fee-components/{admissionFeeComponent}', [\App\Http\Controllers\AdmissionFeeComponentController::class, 'update'])->name('admission-fee-components.update');
        Route::delete('/admission-fee-components/{admissionFeeComponent}', [\App\Http\Controllers\AdmissionFeeComponentController::class, 'destroy'])->name('admission-fee-components.destroy');
        Route::patch('/admission-fee-components/{admissionFeeComponent}/toggle', [\App\Http\Controllers\AdmissionFeeComponentController::class, 'toggleStatus'])->name('admission-fee-components.toggle');
    });

    Route::middleware('permission:payments.view|payments.record')->group(function () {
        Route::get('/billing', [\App\Http\Controllers\BillingPaymentController::class, 'index'])->name('billing.index');
        Route::get('/billing/export', [\App\Http\Controllers\BillingPaymentController::class, 'export'])->name('billing.export');
        Route::get('/billing/{studentInvoice}/installments', [\App\Http\Controllers\BillingPaymentController::class, 'getInstallments'])->name('billing.installments');

        // Buku Kas Umum & Transaksi Operasional (Baca / Ekspor)
        Route::get('/cash-book', [\App\Http\Controllers\CashTransactionController::class, 'index'])->name('cash-book.index');
        Route::get('/cash-book/export', [\App\Http\Controllers\CashTransactionController::class, 'export'])->name('cash-book.export');

        // Laporan Keuangan Terpadu (Laba Rugi, Arus Kas, Neraca, Proyeksi)
        Route::get('/financial-reports', [\App\Http\Controllers\FinancialReportController::class, 'index'])->name('financial-reports.index');
        Route::get('/financial-reports/export', [\App\Http\Controllers\FinancialReportController::class, 'export'])->name('financial-reports.export');

        // RAPBS & Tutup Buku / Rekonsiliasi Kas Periodik (Baca)
        Route::get('/budget-reconciliation', [\App\Http\Controllers\BudgetReconciliationController::class, 'index'])->name('budget-reconciliation.index');
        Route::get('/budget-reconciliation/category-expenses', [\App\Http\Controllers\BudgetReconciliationController::class, 'getCategoryExpenses'])->name('budget-reconciliation.category-expenses');
        Route::get('/budget-reconciliation/preview-balance', [\App\Http\Controllers\BudgetReconciliationController::class, 'getSystemBalancePreview'])->name('budget-reconciliation.preview-balance');

        // Pengaturan Keuangan & Format Penagihan (Baca)
        Route::get('/finance/settings', [\App\Http\Controllers\FinanceSettingController::class, 'index'])->name('finance.settings.index');
    });

    Route::middleware('permission:payments.record')->group(function () {
        Route::post('/billing', [\App\Http\Controllers\BillingPaymentController::class, 'store'])->name('billing.store');
        Route::put('/billing/{studentInvoice}', [\App\Http\Controllers\BillingPaymentController::class, 'update'])->name('billing.update');
        Route::post('/billing/generate-bulk', [\App\Http\Controllers\BillingPaymentController::class, 'generateBulk'])->name('billing.generate-bulk');
        Route::post('/billing/{studentInvoice}/pay', [\App\Http\Controllers\BillingPaymentController::class, 'recordPayment'])->name('billing.pay');
        Route::delete('/billing/{studentInvoice}', [\App\Http\Controllers\BillingPaymentController::class, 'destroy'])->name('billing.destroy');

        // Buku Kas Umum & Transaksi Operasional (Tulis / Hapus)
        Route::post('/cash-book', [\App\Http\Controllers\CashTransactionController::class, 'store'])->name('cash-book.store');
        Route::post('/cash-book/transfer', [\App\Http\Controllers\CashTransactionController::class, 'transfer'])->name('cash-book.transfer');
        Route::post('/cash-book/inter-account-loans/settle-bulk', [\App\Http\Controllers\CashTransactionController::class, 'settleBulkLoans'])->name('cash-book.loans.settle-bulk');
        Route::post('/cash-book/inter-account-loans/{interAccountLoan}/settle', [\App\Http\Controllers\CashTransactionController::class, 'settleLoan'])->name('cash-book.loans.settle');
        Route::delete('/cash-book/{cashTransaction}', [\App\Http\Controllers\CashTransactionController::class, 'destroy'])->name('cash-book.destroy');
        Route::post('/cash-book/categories', [\App\Http\Controllers\CashTransactionController::class, 'storeCategory'])->name('cash-book.categories.store');
        Route::put('/cash-book/categories/{expenseCategory}', [\App\Http\Controllers\CashTransactionController::class, 'updateCategory'])->name('cash-book.categories.update');
        Route::delete('/cash-book/categories/{expenseCategory}', [\App\Http\Controllers\CashTransactionController::class, 'destroyCategory'])->name('cash-book.categories.destroy');
        Route::post('/cash-book/income-categories', [\App\Http\Controllers\CashTransactionController::class, 'storeIncomeCategory'])->name('cash-book.income-categories.store');
        Route::put('/cash-book/income-categories/{incomeCategory}', [\App\Http\Controllers\CashTransactionController::class, 'updateIncomeCategory'])->name('cash-book.income-categories.update');
        Route::delete('/cash-book/income-categories/{incomeCategory}', [\App\Http\Controllers\CashTransactionController::class, 'destroyIncomeCategory'])->name('cash-book.income-categories.destroy');
        Route::post('/cash-book/accounts', [\App\Http\Controllers\CashTransactionController::class, 'storeAccount'])->name('cash-book.accounts.store');
        Route::put('/cash-book/accounts/{cashAccount}', [\App\Http\Controllers\CashTransactionController::class, 'updateAccount'])->name('cash-book.accounts.update');
        Route::delete('/cash-book/accounts/{cashAccount}', [\App\Http\Controllers\CashTransactionController::class, 'destroyAccount'])->name('cash-book.accounts.destroy');

        // RAPBS & Tutup Buku / Rekonsiliasi Kas Periodik (Tulis / Approval)
        Route::post('/budget-reconciliation/budgets', [\App\Http\Controllers\BudgetReconciliationController::class, 'storeBudget'])->name('budget-reconciliation.budgets.store');
        Route::post('/budget-reconciliation/budgets/copy', [\App\Http\Controllers\BudgetReconciliationController::class, 'copyBudgets'])->name('budget-reconciliation.budgets.copy');
        Route::delete('/budget-reconciliation/budgets/{budget}', [\App\Http\Controllers\BudgetReconciliationController::class, 'destroyBudget'])->name('budget-reconciliation.budgets.destroy');
        Route::post('/budget-reconciliation/reconciliations', [\App\Http\Controllers\BudgetReconciliationController::class, 'storeReconciliation'])->name('budget-reconciliation.reconciliations.store');
        Route::patch('/budget-reconciliation/reconciliations/{cashReconciliation}/approve', [\App\Http\Controllers\BudgetReconciliationController::class, 'approveReconciliation'])->name('budget-reconciliation.reconciliations.approve');

        // Pengaturan Keuangan & Format Penagihan (Tulis)
        Route::put('/finance/settings', [\App\Http\Controllers\FinanceSettingController::class, 'update'])->name('finance.settings.update');
    });

    // Penggajian Terotomatisasi (Payroll Engine) & Slip Gaji Digital
    Route::middleware('permission:payments.view|payments.record|staff.view|staff.manage|staff.attendance')->group(function () {
        Route::get('/payroll', [\App\Http\Controllers\PayrollController::class, 'index'])->name('payroll.index');
        Route::get('/payroll/slips/{payrollSlip}', [\App\Http\Controllers\PayrollController::class, 'showSlip'])->name('payroll.slips.show');
    });
    Route::middleware('permission:payments.record|staff.manage')->group(function () {
        Route::post('/payroll/settings', [\App\Http\Controllers\PayrollController::class, 'saveSettings'])->name('payroll.settings.save');
        Route::post('/payroll/configs', [\App\Http\Controllers\PayrollController::class, 'saveConfig'])->name('payroll.configs.save');
        Route::post('/payroll/cash-advances', [\App\Http\Controllers\PayrollController::class, 'storeCashAdvance'])->name('payroll.cash-advances.store');
        Route::patch('/payroll/cash-advances/{cashAdvance}/cancel', [\App\Http\Controllers\PayrollController::class, 'cancelCashAdvance'])->name('payroll.cash-advances.cancel');
        Route::post('/payroll/runs/generate', [\App\Http\Controllers\PayrollController::class, 'generateRun'])->name('payroll.runs.generate');
        Route::put('/payroll/slips/{payrollSlip}', [\App\Http\Controllers\PayrollController::class, 'updateSlip'])->name('payroll.slips.update');
        Route::patch('/payroll/runs/{payrollRun}/publish', [\App\Http\Controllers\PayrollController::class, 'publishRun'])->name('payroll.runs.publish');
        Route::post('/payroll/runs/{payrollRun}/disburse', [\App\Http\Controllers\PayrollController::class, 'disburseRun'])->name('payroll.runs.disburse');
    });

    // ----------------------------------------------------
    // GRUP 5B: TATA USAHA, E-SURAT & BUKU AGENDA PERSURATAN
    // ----------------------------------------------------
    Route::middleware('permission:letters.view|letters.manage')->group(function () {
        Route::get('/letters', [\App\Http\Controllers\OfficialLetterController::class, 'index'])->name('letters.index');
    });
    Route::middleware('permission:letters.manage')->group(function () {
        Route::post('/letters', [\App\Http\Controllers\OfficialLetterController::class, 'store'])->name('letters.store');
        Route::post('/letters/{officialLetter}/cancel', [\App\Http\Controllers\OfficialLetterController::class, 'cancel'])->name('letters.cancel');
        Route::delete('/letters/{officialLetter}', [\App\Http\Controllers\OfficialLetterController::class, 'destroy'])->name('letters.destroy');

        Route::post('/incoming-letters', [\App\Http\Controllers\IncomingLetterController::class, 'store'])->name('incoming-letters.store');
        Route::patch('/incoming-letters/{incomingLetter}/disposition', [\App\Http\Controllers\IncomingLetterController::class, 'updateDisposition'])->name('incoming-letters.disposition');
        Route::delete('/incoming-letters/{incomingLetter}', [\App\Http\Controllers\IncomingLetterController::class, 'destroy'])->name('incoming-letters.destroy');
    });

    // ----------------------------------------------------
    // GRUP 6: PORTAL WALI MURID
    // ----------------------------------------------------
    Route::middleware('permission:parent_portal.access')->group(function () {
        Route::get('/parent-portal', [\App\Http\Controllers\ParentPortalController::class, 'index'])->name('parent-portal.index');
    });

    // Alur "Satu Unit Data": HS Planning, HS Evaluasi (CPA), Project Workspace, Future Planner & Guru Support
    Route::middleware('permission:students.view|academic.coaching|lms.iep.manage|support.observe|partner.portal|parent_portal.access|student_portal.access')->group(function () {
        Route::get('/one-unit-data', [\App\Http\Controllers\OneUnitDataController::class, 'index'])->name('one-unit-data.index');
        Route::post('/one-unit-data/plans', [\App\Http\Controllers\OneUnitDataController::class, 'storePlan'])->name('one-unit-data.plans.store');
        Route::patch('/one-unit-data/plans/{plan}/review', [\App\Http\Controllers\OneUnitDataController::class, 'reviewPlan'])->name('one-unit-data.plans.review');
        Route::patch('/one-unit-data/plans/{plan}/agree', [\App\Http\Controllers\OneUnitDataController::class, 'agreePlan'])->name('one-unit-data.plans.agree');
        Route::post('/one-unit-data/evaluations', [\App\Http\Controllers\OneUnitDataController::class, 'storeEvaluation'])->name('one-unit-data.evaluations.store');
        Route::patch('/one-unit-data/evaluations/{evaluation}/parent-feedback', [\App\Http\Controllers\OneUnitDataController::class, 'parentFeedback'])->name('one-unit-data.evaluations.parent-feedback');
        Route::post('/one-unit-data/future-plans', [\App\Http\Controllers\OneUnitDataController::class, 'storeFuturePlan'])->name('one-unit-data.future-plans.store');
        Route::post('/one-unit-data/projects', [\App\Http\Controllers\OneUnitDataController::class, 'storeProject'])->name('one-unit-data.projects.store');
        Route::patch('/one-unit-data/projects/{project}', [\App\Http\Controllers\OneUnitDataController::class, 'updateProject'])->name('one-unit-data.projects.update');
        Route::post('/one-unit-data/support-logs', [\App\Http\Controllers\OneUnitDataController::class, 'storeSupportLog'])->name('one-unit-data.support-logs.store');
    });

    // Pusat Operasional Tahap 4: Kalender Sekolah, Guru Pengganti, Rekam Medis, Alumni, Booking Fasilitas & PO Vendor
    Route::middleware('permission:schedules.view|schedules.manage|students.view|rooms.view|governance.operations|academic.manage')->group(function () {
        Route::get('/operational-hub', [\App\Http\Controllers\OperationalHubController::class, 'index'])->name('operational-hub.index');
        Route::post('/operational-hub/events', [\App\Http\Controllers\OperationalHubController::class, 'storeEvent'])->name('operational-hub.events.store');
        Route::delete('/operational-hub/events/{event}', [\App\Http\Controllers\OperationalHubController::class, 'destroyEvent'])->name('operational-hub.events.destroy');
        Route::post('/operational-hub/substitutions', [\App\Http\Controllers\OperationalHubController::class, 'storeSubstitution'])->name('operational-hub.substitutions.store');
        Route::post('/operational-hub/medical-records', [\App\Http\Controllers\OperationalHubController::class, 'storeMedicalRecord'])->name('operational-hub.medical.store');
        Route::post('/operational-hub/alumni', [\App\Http\Controllers\OperationalHubController::class, 'storeAlumni'])->name('operational-hub.alumni.store');
        Route::post('/operational-hub/bookings', [\App\Http\Controllers\OperationalHubController::class, 'storeBooking'])->name('operational-hub.bookings.store');
        Route::patch('/operational-hub/bookings/{booking}/status', [\App\Http\Controllers\OperationalHubController::class, 'updateBookingStatus'])->name('operational-hub.bookings.status');
        Route::post('/operational-hub/purchase-orders', [\App\Http\Controllers\OperationalHubController::class, 'storePurchaseOrder'])->name('operational-hub.po.store');
        Route::patch('/operational-hub/purchase-orders/{purchaseOrder}/status', [\App\Http\Controllers\OperationalHubController::class, 'updatePurchaseOrderStatus'])->name('operational-hub.po.status');
    });

    // ----------------------------------------------------
    // GRUP 7: SISTEM, PENGATURAN & AUDIT
    // ----------------------------------------------------
    Route::middleware('permission:audit_logs.view')->group(function () {
        Route::get('/audit-logs', [\App\Http\Controllers\AuditLogController::class, 'index'])->name('audit-logs.index');
        Route::post('/audit-logs/clear-old', [\App\Http\Controllers\AuditLogController::class, 'clearOld'])->name('audit-logs.clear-old');
    });

    Route::middleware('permission:backups.manage')->group(function () {
        Route::get('/backups', [\App\Http\Controllers\SystemBackupController::class, 'index'])->name('backups.index');
        Route::post('/backups', [\App\Http\Controllers\SystemBackupController::class, 'store'])->name('backups.store');
        Route::get('/backups/{systemBackup}/download', [\App\Http\Controllers\SystemBackupController::class, 'download'])->name('backups.download');
        Route::delete('/backups/{systemBackup}', [\App\Http\Controllers\SystemBackupController::class, 'destroy'])->name('backups.destroy');
    });

    Route::middleware('permission:settings.manage')->group(function () {
        Route::get('/settings', [SettingController::class, 'index'])->name('settings.index');
        Route::get('/setting', fn () => redirect()->route('settings.index'));
        Route::put('/settings', [SettingController::class, 'update'])->name('settings.update');
        Route::put('/settings/preset', [SettingController::class, 'updatePreset'])->name('settings.preset.update');
        Route::put('/settings/theme', [SettingController::class, 'updateTheme'])->name('settings.theme.update');
        Route::put('/settings/cms', [SettingController::class, 'updateCms'])->name('settings.cms.update');
        Route::put('/settings/terminology', [SettingController::class, 'updateTerminology'])->name('settings.terminology.update');

        // Manajemen Template Desain (CMS Theme Engine)
        Route::post('/settings/templates/upload', [\App\Http\Controllers\TemplateController::class, 'upload'])->name('settings.templates.upload');
        Route::post('/settings/templates/install-fm27', [\App\Http\Controllers\TemplateController::class, 'installFm27'])->name('settings.templates.install-fm27');
        Route::put('/settings/templates/{slug}/activate', [\App\Http\Controllers\TemplateController::class, 'activate'])->name('settings.templates.activate');
        Route::delete('/settings/templates/{slug}', [\App\Http\Controllers\TemplateController::class, 'destroy'])->name('settings.templates.destroy');
        Route::get('/settings/templates/{slug}/download', [\App\Http\Controllers\TemplateController::class, 'download'])->name('settings.templates.download');

        // CMS Slider & Footer Publik
        Route::get('/settings/sliders', [\App\Http\Controllers\CmsSliderController::class, 'index'])->name('cms.sliders.index');
        Route::post('/settings/sliders', [\App\Http\Controllers\CmsSliderController::class, 'update'])->name('cms.sliders.update');
    });

    // Pengaturan Cabang & Struktur Lembaga (Superadmin/Admin via settings.manage, Kepala TU via branches.manage)
    Route::middleware('permission:settings.manage|branches.manage')->group(function () {
        Route::get('/settings/branches', [\App\Http\Controllers\SchoolBranchController::class, 'index'])->name('settings.branches.index');
        Route::get('/setting/branches', fn () => redirect()->route('settings.branches.index'));
        Route::post('/settings/branches', [\App\Http\Controllers\SchoolBranchController::class, 'store'])->name('settings.branches.store');
        Route::put('/settings/branches/{branch}', [\App\Http\Controllers\SchoolBranchController::class, 'update'])->name('settings.branches.update');
        Route::delete('/settings/branches/{branch}', [\App\Http\Controllers\SchoolBranchController::class, 'destroy'])->name('settings.branches.destroy');
        Route::post('/settings/branches/structure', [\App\Http\Controllers\SchoolBranchController::class, 'updateStructure'])->name('settings.branches.structure');
    });

    Route::middleware('permission:users.manage')->group(function () {
        Route::get('/users', [\App\Http\Controllers\UserController::class, 'index'])->name('users.index');
        Route::post('/users', [\App\Http\Controllers\UserController::class, 'store'])->name('users.store');
        Route::put('/users/{user}', [\App\Http\Controllers\UserController::class, 'update'])->name('users.update');
        Route::patch('/users/{user}/reset-password', [\App\Http\Controllers\UserController::class, 'resetPassword'])->name('users.reset-password');
        Route::delete('/users/{user}', [\App\Http\Controllers\UserController::class, 'destroy'])->name('users.destroy');
    });

    Route::middleware('permission:roles.manage')->group(function () {
        Route::get('/roles', [\App\Http\Controllers\RoleController::class, 'index'])->name('roles.index');
        Route::put('/roles/{role}', [\App\Http\Controllers\RoleController::class, 'update'])->name('roles.update');
    });

    // Profil Pengguna (Semua pengguna yang login)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Modul Sistem Survei Evaluasi Guru & Kotak Aspirasi
    Route::get('/surveys', [\App\Http\Controllers\SurveyAspirationController::class, 'index'])->name('surveys.index');
    Route::post('/surveys/teacher-evaluations', [\App\Http\Controllers\SurveyAspirationController::class, 'storeTeacherEvaluation'])->name('surveys.teacher-evaluations.store');
    Route::post('/surveys/aspirations', [\App\Http\Controllers\SurveyAspirationController::class, 'storeAspiration'])->name('surveys.aspirations.store');
    Route::middleware('permission:settings.manage|staff.manage|admissions.manage')->group(function () {
        Route::patch('/surveys/aspirations/{aspiration}/respond', [\App\Http\Controllers\SurveyAspirationController::class, 'respondAspiration'])->name('surveys.aspirations.respond');
    });

    // Modul Integrasi WhatsApp Gateway & Saluran Siaran
    Route::middleware('permission:settings.manage|fees.manage|attendance.manage')->group(function () {
        Route::get('/whatsapp-gateway', [\App\Http\Controllers\WhatsappGatewayController::class, 'index'])->name('whatsapp-gateway.index');
        Route::put('/whatsapp-gateway/config', [\App\Http\Controllers\WhatsappGatewayController::class, 'updateConfig'])->name('whatsapp-gateway.config.update');
        Route::post('/whatsapp-gateway/test', [\App\Http\Controllers\WhatsappGatewayController::class, 'sendTestMessage'])->name('whatsapp-gateway.test');
        Route::post('/whatsapp-gateway/broadcasts', [\App\Http\Controllers\WhatsappGatewayController::class, 'storeBroadcast'])->name('whatsapp-gateway.broadcasts.store');
        Route::post('/whatsapp-gateway/broadcasts/{broadcast}/process', [\App\Http\Controllers\WhatsappGatewayController::class, 'processBroadcast'])->name('whatsapp-gateway.broadcasts.process');
        Route::post('/whatsapp-gateway/invoices/{invoice}/remind', [\App\Http\Controllers\WhatsappGatewayController::class, 'sendInvoiceReminder'])->name('whatsapp-gateway.invoices.remind');
    });
});

require __DIR__.'/auth.php';

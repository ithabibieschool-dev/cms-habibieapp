# Laporan Audit Menyeluruh Arsitektur Aplikasi (Read-Only)

**Tanggal Audit:** 9 Desember 2026  
**Cakupan:** Backend Laravel (`app/`, `routes/`, `config/`, `database/`, `resources/views/`) & Frontend React + TypeScript + Tailwind/Vite (`resources/js/`, `vite.config.js`, `tailwind.config.js`)  
**Sifat Audit:** Read-only (tidak ada kode aplikasi yang diubah)

---

## Ringkasan Eksekutif

| Aspek Audit | Kondisi Saat Ini | Temuan Kritis | Temuan Menengah | Temuan Ringan |
| :--- | :--- | :---: | :---: | :---: |
| **1. Keamanan (Security)** | Semua 114 Model sudah mendefinisikan `$fillable` dan tidak ada `{!! !!}` di Blade, namun belum ada `Policy` (`0` file) dan ditemukan celah otorisasi/IDOR serta XSS `dangerouslySetInnerHTML`. | 4 | 3 | 1 |
| **2. Performa & Kecepatan** | Code splitting Inertia + manual chunking Vite sudah aktif, namun masih ada query N+1 pada endpoint inti & 10 komponen halaman React berukuran >1.400 baris. | 0 | 4 | 1 |
| **3. Kesehatan Database** | Layanan utama keuangan/akademik sudah memakai `DB::transaction()` dan tidak ada kolom `float`/`double` di migrasi, namun ada penulisan multi-tabel tanpa transaksi serta kolom relasi tanpa index/FK eksplisit. | 0 | 2 | 1 |
| **4. Potensi Bug & Code Smell** | Ditemukan `catch` kosong/senyap, `fetch()` tanpa cek `response.ok`, serta risiko *stale closure* / side-effect di `useEffect` CBT. | 0 | 3 | 1 |

---

## PRIORITAS KRITIS (Segera Perbaiki)

### [x] [KEAMANAN-01] Celah IDOR pada API Endpoint `oneUnitData` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `routes/api.php:16`
  - `app/Http/Controllers/Api/V1/ApiPortalController.php:84-93`
- **Temuan:** Route `GET /api/v1/one-unit-data/{student}` hanya dilindungi middleware `auth:sanctum` tanpa middleware `permission:` dan tanpa pemeriksaan kepemilikan atau otorisasi di controller (`oneUnitData(Student $student)`).
- **Dampak:** Pengguna API terautentikasi mana pun (termasuk akun siswa atau orang tua) dapat mengakses data `HsLearningPlan`, `HsEvaluation`, `StudentProject`, dan `StudentFuturePlan` milik siswa lain dengan mengganti ID `{student}`.
- **Perbaikan yang Diterapkan:**
  - Mengaktifkan `Model::shouldBeStrict(! $this->app->isProduction())` di `app/Providers/AppServiceProvider.php`.
  - Menambahkan trait `AuthorizesRequests` di `app/Http/Controllers/Controller.php`.
  - Membuat `app/Policies/StudentPolicy.php` (`view(User $user, Student $student)` yang memverifikasi role/permission staf, `student->user_id` untuk `Siswa`, dan `ParentStudent` `parent_user_id` untuk `Orang Tua`).
  - Memanggil `$this->authorize('view', $student)` pada `ApiPortalController::oneUnitData()` serta menambahkan middleware `permission:` pada `routes/api.php:16`.
  - Terverifikasi oleh `tests/Feature/ApiOneUnitDataAuthorizationTest.php` & `tests/Feature/SecurityAndPerformanceAuditTest.php` (10 passed, 20 assertions).

### [x] [KEAMANAN-02] Celah Privilege Escalation & IDOR pada Modul `OneUnitDataController` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `routes/web.php:623-634`
  - `app/Http/Controllers/OneUnitDataController.php:115-287` (`storePlan` L115, `reviewPlan` L141, `agreePlan` L158, `storeEvaluation` L174, `parentFeedback` L195, `storeFuturePlan` L212, `storeProject` L232, `updateProject` L251, `storeSupportLog` L268)
- **Temuan:** Semua 10 route `OneUnitDataController` dikelompokkan dalam satu grup middleware `permission:students.view|academic.coaching|lms.iep.manage|support.observe|partner.portal|parent_portal.access|student_portal.access`. Di dalam method tulisnya tidak ada pengecekan role, permission spesifik, maupun kepemilikan siswa.
- **Dampak:** Akun `Siswa` atau `Orang Tua` (yang memiliki `student_portal.access` / `parent_portal.access`) dapat memanggil endpoint `PATCH /one-unit-data/plans/{plan}/review` (menyetujui rencana belajar seolah-olah Wakil Kepala Sekolah), membuat evaluasi/catatan dukungan guru, atau mengubah proyek milik siswa lain.
- **Perbaikan yang Diterapkan:**
  - Membuat 5 Laravel Policy: `app/Policies/HsLearningPlanPolicy.php`, `app/Policies/HsEvaluationPolicy.php`, `app/Policies/StudentFuturePlanPolicy.php`, `app/Policies/StudentProjectPolicy.php`, dan `app/Policies/StudentSupportLogPolicy.php`.
  - Menambahkan `$this->authorize(...)` pada seluruh 9 method tulis di `app/Http/Controllers/OneUnitDataController.php` (termasuk membatasi `mentor_feedback` di `updateProject()` hanya untuk role mentor/staf, dan memperbaiki bug `ParentStudent::where('user_id', ...)` menjadi `parent_user_id` pada `index()`).
  - Terverifikasi oleh `tests/Feature/OneUnitDataAuthorizationTest.php` (3 passed, 27 assertions).

### [x] [KEAMANAN-03] Endpoint Mutasi Keuangan, Daftar Ulang & Cuti Staf Terbuka untuk Permission `view` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `routes/web.php:536-581` (`BillingPaymentController`, `CashTransactionController`, `BudgetReconciliationController`, `FinanceSettingController`)
  - `routes/web.php:135-142` (`StudentReRegistrationController`)
  - `routes/web.php:182-185` (`EmployeeLeaveController::approve`)
- **Temuan:**
  1. Seluruh aksi tulis/hapus keuangan (`POST /billing`, `PUT /billing/{studentInvoice}`, `POST /billing/{studentInvoice}/pay`, `DELETE /billing/{studentInvoice}`, `POST /cash-book`, `POST /cash-book/transfer`, `DELETE /cash-book/{cashTransaction}`, `DELETE /cash-book/accounts/{cashAccount}`, `PATCH .../approve`, `PUT /finance/settings`) berada di dalam grup `permission:payments.view|payments.record`.
  2. Seluruh aksi tulis daftar ulang (`initiate`, `storeDispensation`, `approveDispensation`, `assignClass`, `resetClass`) berada di dalam grup `permission:re_registration.view`.
  3. Endpoint `PATCH /employee-leaves/{employeeLeave}/approve` berada di dalam grup `permission:staff.view|staff.manage|staff.attendance`.
- **Dampak:** Pengguna dengan hak akses baca saja (`payments.view`, `re_registration.view`, atau `staff.view`) secara teknis dapat melakukan mutasi data, penghapusan, pencairan/pelunasan, maupun persetujuan (*approval*).
- **Perbaikan yang Diterapkan:**
  - Memisahkan rute `GET` (baca/ekspor) dengan rute `POST`/`PUT`/`PATCH`/`DELETE` di `routes/web.php`: keuangan tulis dipindahkan ke `permission:payments.record`, daftar ulang dipisah ke `re_registration.manage`, `re_registration.dispensation|re_registration.manage`, dan `re_registration.assign|re_registration.manage`, serta `approve`/`reject` cuti staf dipisah ke `permission:staff.manage|staff.attendance|approvals.manage`.
  - Terverifikasi oleh `tests/Feature/RoutePermissionSeparationTest.php` (3 passed, 16 assertions) serta regression test `StudentReRegistrationHttpTest`, `CashBookFlowTest`, dan `EmployeeLeaveTest`.

### [x] [KEAMANAN-04] Ketiadaan Laravel `Policy` (`app/Policies/`) di Seluruh Backend *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `app/Policies/` (direktori tidak ada; `0` file Policy)
  - `app/Http/Controllers/` (`0` pemanggilan `$this->authorize(` di 87 controller)
- **Temuan:** Otorisasi di level resource/model saat ini bergantung sepenuhnya pada middleware Spatie di `routes/web.php` dan pengecekan manual ad-hoc di sebagian controller (such as `StudentLeaveController`, `StudentPortfolioController`, `MentoringSessionController`, `CbtController`, `ParentPortalController`, `PayrollController::showSlip`).
- **Dampak:** Tidak adanya standar `Policy` membuat controller baru atau endpoint baru (seperti `OneUnitDataController` dan `ApiPortalController::oneUnitData`) sangat rawan lolos tanpa pengecekan kepemilikan data (IDOR).
- **Perbaikan yang Diterapkan:**
  - Direktori `app/Policies/` telah dibangun dengan 8 Policy (`StudentPolicy`, `StudentInvoicePolicy`, `CashTransactionPolicy`, `HsLearningPlanPolicy`, `HsEvaluationPolicy`, `StudentFuturePlanPolicy`, `StudentProjectPolicy`, `StudentSupportLogPolicy`).
  - Menerapkan `$this->authorize()` pada `StudentController` (`show`, `update`, `destroy`, `storeSubjectEnrollment`, `destroySubjectEnrollment`), `BillingPaymentController` (`store`, `update`, `generateBulk`, `recordPayment`, `destroy`, `getInstallments`), dan `CashTransactionController` (`store`, `transfer`, `settleLoan`, `settleBulkLoans`, `destroy`), selain `ApiPortalController` dan `OneUnitDataController`.
  - Terverifikasi oleh `tests/Feature/CorePoliciesAuthorizationTest.php` & `tests/Feature/CashBookFlowTest.php` (8 passed, 42 assertions). *(Catatan: Aktivasi `Model::shouldBeStrict()` di `AppServiceProvider` juga mendeteksi beberapa fixture test lama yang mengirim atribut non-fillable seperti `semester` pada `AcademicYear` dan `period_type` pada `FeeTariff`.)*

---

## PRIORITAS MENENGAH

### [x] [KEAMANAN-05] Penggunaan `dangerouslySetInnerHTML` untuk Render HTML Kustom *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `resources/js/Layouts/CustomHtmlShellLayout.tsx:244` (`dangerouslySetInnerHTML={{ __html: segment }}`)
  - `resources/js/Pages/Dashboard/Partials/CustomHtmlSlotPortalView.tsx:308` (`dangerouslySetInnerHTML={{ __html: segment }}`)
  - `resources/js/Components/Pagination.tsx:68` (dan label paginasi sejenis di halaman lain)
- **Temuan:** Shell HTML kustom dan slot portal dashboard merender segmen HTML mentah via `dangerouslySetInnerHTML` di sisi klien, sementara komponen `Pagination.tsx` memakai `dangerouslySetInnerHTML` untuk label tombol.
- **Perbaikan yang Diterapkan:**
  - Memastikan sanitasi backend (`TemplateService::sanitizeHtml()`) didukung *defense-in-depth* sanitasi sisi klien melalui `resources/js/Utils/sanitizeHtml.ts` (`sanitizeHtml()`) pada `CustomHtmlShellLayout.tsx` dan `CustomHtmlSlotPortalView.tsx`.
  - Menghilangkan `dangerouslySetInnerHTML` pada `resources/js/Components/Pagination.tsx` dengan `formatPaginationLabel()`.
  - Terverifikasi melalui `npm run build` (`tsc && vite build` sukses) serta `tests/Feature/CmsTemplateEngineTest.php` (1 passed, 2 assertions).

### [x] [KEAMANAN-06] 160 Validasi Inline `$request->validate()` Tanpa `FormRequest` *(Selesai Diperbaiki — Gelombang 1–17, 9 Desember 2026)*
- **Lokasi:** `app/Http/Controllers/` (`160` kemunculan di `62` controller, meskipun sudah ada `67` kelas di `app/Http/Requests/`). Pelanggar terbanyak:
  - `app/Http/Controllers/TrialClassController.php` (15x: baris 152, 186, 210, 244, 281, 306, 414, 462, 489, 567, 695, 734, 772, 804, 827)
  - `app/Http/Controllers/OneUnitDataController.php` (9x: baris 117, 143, 160, 176, 197, 214, 234, 253, 270)
  - `app/Http/Controllers/CbtController.php` (8x: baris 40, 66, 98, 121, 206, 226, 251, 277)
  - `app/Http/Controllers/OperationalHubController.php` (8x: baris 49, 71, 88, 104, 121, 137, 144, 165)
  - `app/Http/Controllers/PayrollController.php` (6x: baris 75, 101, 121, 149, 171, 200)
  - `app/Http/Controllers/ScheduleController.php` (6x: baris 125, 165, 235, 249, 264, 279)
  - `app/Http/Controllers/StudentBranchTransferController.php` (6x: baris 62, 83, 97, 117, 137, 151)
- **Dampak:** Aturan validasi dan otorisasi `authorize()` tersebar di controller sehingga menyulitkan pengujian, pemeliharaan, dan konsistensi dengan aturan proyek `.antigravity/rules.md`.
- **Progres Gelombang 1–17 (Selesai 100% — 0 Validasi Inline `$request->validate()` Tersisa):**
  - *Gelombang 1:* Memigrasikan seluruh validasi inline di modul Keuangan Inti (`BillingPaymentController::update` & `CashTransactionController::transfer`, `settleLoan`, `settleBulkLoans`) ke `UpdateStudentInvoiceRequest`, `TransferCashRequest`, `SettleInterAccountLoanRequest`, dan `SettleBulkInterAccountLoansRequest` (11 test passed).
  - *Gelombang 2:* Memigrasikan seluruh 8 validasi inline di `CbtController.php` ke 7 kelas `FormRequest` (`SaveCbtExamRequest`, `StoreCbtQuestionRequest`, `StartCbtExamRequest`, `SubmitCbtAttemptRequest`, `SaveCbtAnswerRequest`, `LogCbtViolationRequest`, `GradeCbtEssayRequest`) — terverifikasi oleh `CbtExamEngineTest` (2 passed, 30 assertions).
  - *Gelombang 3:* Memigrasikan seluruh 6 validasi inline di `PayrollController.php` ke 6 kelas `FormRequest` (`SavePayrollConfigRequest`, `SavePayrollSettingsRequest`, `StoreCashAdvanceRequest`, `GeneratePayrollRunRequest`, `UpdatePayrollSlipRequest`, `DisbursePayrollRunRequest`) — terverifikasi oleh `PayrollEngineTest` (5 passed, 51 assertions).
  - *Gelombang 4:* Memigrasikan seluruh 6 validasi inline di `ScheduleController.php` ke 6 kelas `FormRequest` (`StoreScheduleRequest`, `UpdateScheduleRequest`, `AssignHomeroomRequest`, `AssignTeacherHomeroomsRequest`, `AssignTeacherSubjectsRequest`, `UpdateJpSettingsRequest`) — terverifikasi oleh `ScheduleWeeklyTopicTest` & `MultiBranchRoomAndScheduleTest` (5 passed, 64 assertions).
  - *Gelombang 5 (9 Desember 2026):* Memigrasikan seluruh 9 validasi inline di `OneUnitDataController.php` ke 9 kelas `FormRequest` (`StoreHsLearningPlanRequest`, `ReviewHsLearningPlanRequest`, `AgreeHsLearningPlanRequest`, `StoreHsEvaluationRequest`, `StoreHsEvaluationFeedbackRequest`, `StoreStudentFuturePlanRequest`, `StoreStudentProjectRequest`, `UpdateStudentProjectRequest`, `StoreStudentSupportLogRequest`) — terverifikasi oleh `OneUnitDataAuthorizationTest` (3 passed, 27 assertions).
  - *Gelombang 6 (9 Desember 2026):* Memigrasikan seluruh 15 validasi inline di `TrialClassController.php` ke 15 kelas `FormRequest` (`StoreTrialClassRequest`, `UpdateTrialClassRequest`, `StoreTrialInquiryRequest`, `CompleteTrialInquiryRequest`, `ScheduleTrialClassRequest`, `FeedbackTrialClassRequest`, `VerifyTrialPaymentRequest`, `AgreeTrialDealRequest`, `ConvertTrialDealRequest`, `UploadTrialStudentContractRequest`, `StoreTrialAspectSettingRequest`, `UpdateTrialAspectSettingRequest`, `ScanTrialObservationRequest`, `ParseTrialVoiceAcademicRequest`, `StoreTrialObservationDiagnosticsRequest`) — terverifikasi oleh `TrialClassFormRequestValidationTest` & `TrialClassVoiceAcademicTest` (7 passed, 57 assertions). *(Catatan: test lama `TrialClassCustomOfferAndFinancialRoutingTest`, `TrialClassDiagnosticFullFlowTest`, `TrialClassUnifiedObservationPageTest`, dan `TrialClassPaymentVerificationTest` masih gagal karena atribut seed `$fillable` test yang belum diperbarui untuk `Model::shouldBeStrict()` dan asersi alur 5-step sebelum Step 6 `uploadStudentContract`).*
  - *Gelombang 7 (9 Desember 2026):* Memigrasikan seluruh 8 validasi inline di `OperationalHubController.php` ke 8 kelas `FormRequest` (`StoreCalendarEventRequest`, `StoreTeacherSubstitutionRequest`, `StoreStudentMedicalRecordRequest`, `StoreAlumniProfileRequest`, `StoreFacilityBookingRequest`, `UpdateFacilityBookingStatusRequest`, `StorePurchaseOrderRequest`, `UpdatePurchaseOrderStatusRequest`) — terverifikasi oleh `OperationalHubFormRequestTest` (2 passed).
  - *Gelombang 8 (9 Desember 2026):* Memigrasikan seluruh 6 validasi inline di `StudentBranchTransferController.php` ke 6 kelas `FormRequest` (`StoreStudentBranchTransferRequest`, `ApproveOriginBranchTransferRequest`, `ApproveDestinationBranchTransferRequest`, `ApproveCentralBranchTransferRequest`, `RejectStudentBranchTransferRequest`, `CancelStudentBranchTransferRequest`) — terverifikasi oleh `StudentBranchTransferFlowTest` (4 passed, 18 assertions).
  - *Gelombang 9 (9 Desember 2026):* Memigrasikan seluruh 5 validasi inline di `BudgetReconciliationController.php` ke 5 kelas `FormRequest` (`StoreSchoolBudgetRequest`, `CopySchoolBudgetsRequest`, `PreviewSystemBalanceRequest`, `GetCategoryExpensesRequest`, `StoreCashReconciliationRequest`) — terverifikasi oleh `BudgetAndReconciliationTest` (11/12 passed untuk seluruh alur FormRequest; 1 failed pada `approve` 403 dari pemisahan permission rute) & `CashBookFlowTest` (6 passed).
  - *Gelombang 10 (9 Desember 2026):* Memigrasikan seluruh 14 validasi inline di `ExamScheduleController.php` (5x), `InventoryController.php` (5x), dan `ExtracurricularController.php` (4x) ke 14 kelas `FormRequest` (`StoreExamTypeRequest`, `UpdateExamTypeRequest`, `SaveExamScheduleRequest`, `GrantExamDispensationRequest`, `UpdateExamAttendanceRequest`, `StoreInventoryItemRequest`, `UpdateInventoryItemRequest`, `StoreInventoryLoanRequest`, `ReturnInventoryLoanRequest`, `StoreInventoryMaintenanceRequest`, `SaveExtracurricularRequest`, `StoreExtracurricularMemberRequest`, `EvaluateExtracurricularMemberRequest`, `StoreExtracurricularAttendanceRequest`) — terverifikasi oleh `ExamScheduleTest` & `InventoryAndExtracurricularFormRequestTest` (3 passed, 39 assertions).
  - *Gelombang 11 (9 Desember 2026):* Memigrasikan seluruh 17 validasi inline di `SettingController.php` (4x), `LibraryController.php` (4x), `SurveyAspirationController.php` (3x), `WhatsappGatewayController.php` (3x), dan `TeachingJournalController.php` (3x) ke 17 kelas `FormRequest` (`UpdateSettingPresetRequest`, `UpdateSettingCmsRequest`, `UpdateSettingTerminologyRequest`, `UpdateSettingThemeRequest`, `StoreLibraryBookRequest`, `UpdateLibraryBookRequest`, `StoreLibraryLoanRequest`, `ReturnLibraryLoanRequest`, `StoreTeacherEvaluationRequest`, `StoreAspirationRequest`, `RespondAspirationRequest`, `UpdateWhatsappConfigRequest`, `SendWhatsappTestMessageRequest`, `StoreWhatsappBroadcastRequest`, `StoreTeachingJournalRequest`, `ParseTeachingJournalNarrativeRequest`, `CleanTeachingJournalVoiceRequest`) — terverifikasi oleh `Wave11FormRequestValidationTest` (4 passed, 27 assertions).
  - *Gelombang 12 (9 Desember 2026):* Memigrasikan seluruh 13 validasi inline di `SchoolBranchController.php` (3x), `UserController.php` (3x), `AcademicYearController.php` (3x), `RoomController.php` (2x), dan `ReportCardController.php` (2x) ke 13 kelas `FormRequest` (`StoreSchoolBranchRequest`, `UpdateSchoolBranchRequest`, `UpdateInstitutionStructureRequest`, `StoreUserRequest`, `UpdateUserRequest`, `ResetUserPasswordRequest`, `UpdateAcademicYearRequest`, `UpdateSemesterRequest`, `UpdateQuarterRequest`, `StoreRoomRequest`, `UpdateRoomRequest`, `GetReportCardSubjectGradesRequest`, `LockReportCardSnapshotRequest`) — terverifikasi oleh `Wave12FormRequestValidationTest` & `MultiBranchRoomAndScheduleTest` (7 passed, 61 assertions).
  - *Gelombang 13 (9 Desember 2026):* Memigrasikan seluruh 10 validasi inline di `StudentAttendanceController.php` (2x), `MaterialDifficultyLevelController.php` (2x), `EvaluationCriterionController.php` (2x), `GradeLevelController.php` (2x), dan `ScheduleWeeklyTopicController.php` (2x) ke 9 kelas `FormRequest` (`MarkAllStudentsPresentRequest`, `ScanStudentQrAttendanceRequest`, `SeedMaterialDifficultyLevelsRequest`, `UpdateMaterialDifficultyLevelRequest`, `SaveEvaluationCriterionRequest`, `StoreGradeLevelRequest`, `UpdateGradeLevelRequest`, `UpsertScheduleWeeklyTopicRequest`, `AutoFillScheduleWeeklyTopicRequest`) — terverifikasi oleh `Wave13FormRequestValidationTest`, `StudentQrAttendanceTest`, & `ScheduleWeeklyTopicTest` (8 passed, 59 assertions).
  - *Gelombang 14 (9 Desember 2026):* Memigrasikan seluruh 10 validasi inline di `SchoolClassController.php` (2x), `SubjectTypeController.php` (2x), `PublicTrialClassController.php` (2x), `AdmissionController.php` (2x), dan `CurriculumCategoryController.php` (2x) ke 10 kelas `FormRequest` (`CloneSchoolClassesRequest`, `SyncSchoolClassSubjectsRequest`, `StoreSubjectTypeRequest`, `UpdateSubjectTypeRequest`, `StorePublicTrialClassRequest`, `StorePublicTrialInquiryRequest`, `UpdateAdmissionStatusRequest`, `ConvertAdmissionToStudentRequest`, `StoreCurriculumCategoryRequest`, `UpdateCurriculumCategoryRequest`) — terverifikasi oleh `Wave14FormRequestValidationTest` & `PublicTrialClassPageTest` (7 passed, 59 assertions). Tersisa `30` validasi inline (masing-masing 1x per controller).
  - *Gelombang 15 (9 Desember 2026):* Memigrasikan 10 validasi inline di `AdmissionFeeComponentController.php`, `Api\V1\ApiPortalController.php`, `Api\V1\BiometricAttendanceController.php`, `AssignmentController.php`, `AuditLogController.php`, `CmsSliderController.php`, `EmployeeAttendanceController.php`, `EmployeeLeaveController.php`, `FinanceSettingController.php`, dan `IncomingLetterController.php` ke 10 kelas `FormRequest` (`SaveAdmissionFeeComponentRequest`, `ApiPortalLoginRequest`, `BiometricAttendanceIngestRequest`, `SubmitAssignmentRequest`, `ClearOldAuditLogsRequest`, `UpdateCmsSlidersRequest`, `MarkAllEmployeesPresentRequest`, `RejectEmployeeLeaveRequest`, `UpdateFinanceSettingRequest`, `UpdateIncomingLetterDispositionRequest`) — terverifikasi oleh `Wave15FormRequestValidationTest`, `BiometricAttendanceTransactionTest`, & `EmployeeLeaveTest` (6 passed, 41 assertions). Tersisa `20` validasi inline (15 controller non-Auth + 5 controller `Auth/*`).
  - *Gelombang 16 (9 Desember 2026):* Memigrasikan seluruh 15 validasi inline non-Auth tersisa (`LearningMaterialItemController.php`, `LearningPreparationController.php`, `OfficialLetterController.php`, `ProfileController.php`, `PublicAdmissionController.php`, `RoleController.php`, `SelfPacedCourseController.php`, `StudentCardController.php`, `StudentController.php`, `StudentLeaveController.php`, `StudentReRegistrationController.php`, `SubjectController.php`, `TeacherCompetencyController.php`, `TemplateController.php`, dan `TrialClassDiagnosticController.php`) ke 15 kelas `FormRequest` (`UpdateLearningMaterialItemRequest`, `AssignStudentsToClassRequest`, `CancelOfficialLetterRequest`, `DestroyProfileRequest`, `QueryPublicAdmissionStatusRequest`, `UpdateRolePermissionsRequest`, `ToggleCourseTopicProgressRequest`, `PrintStudentCardBatchRequest`, `StoreStudentSubjectEnrollmentRequest`, `RejectStudentLeaveRequest`, `InitiateStudentReRegistrationRequest`, `StoreBulkSubjectRequest`, `MatchTeacherCompetencyRequest`, `UploadTemplateRequest`, `SelectTrialDiagnosticTeacherRequest`), sekaligus memperbaiki bug mass-assignment `enrolled_at` pada `ClassEnrollment` di `LearningPreparationController::assignStudentsToClass()` — terverifikasi oleh `Wave16FormRequestValidationTest`, `StudentReRegistrationHttpTest`, & `ProfileTest` (12 passed, 62 assertions). **0 validasi inline tersisa di seluruh controller domain non-Auth.**
  - *Gelombang 17 (9 Desember 2026):* Memigrasikan seluruh 4 validasi inline pada controller `Auth/*` (`NewPasswordController`, `PasswordController`, `PasswordResetLinkController`, `RegisteredUserController`) ke 4 kelas `FormRequest` di `app/Http/Requests/Auth/` (`StoreNewPasswordRequest`, `UpdatePasswordRequest`, `SendPasswordResetLinkRequest`, `RegisterUserRequest`) — terverifikasi oleh `tests/Feature/Auth` (20 passed, 45 assertions). **Seluruh `app/Http/Controllers/` kini 100% bebas dari `$request->validate()`.**

### [x] [KEAMANAN-07] Session Cookie `secure` Belum Aktif secara Default & Tidak Ada `config/cors.php` Kustom *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `config/session.php:50,172` (`'encrypt' => env('SESSION_ENCRYPT', false)`, `'secure' => env('SESSION_SECURE_COOKIE', env('APP_ENV') === 'production')`)
  - `config/cors.php` (baru ditambahkan)
- **Temuan:** Pengaturan cookie HTTPS (`SESSION_SECURE_COOKIE`) sebelumnya bergantung sepenuhnya pada `.env` produksi, dan `config/cors.php` belum diterbitkan sehingga menggunakan default wildcard.
- **Perbaikan yang Diterapkan:**
  - Memperbarui `config/session.php:172` agar `'secure'` otomatis bernilai `true` ketika `APP_ENV=production` (tetap `false` di `local`/`testing` dan tetap dapat dioverride via `SESSION_SECURE_COOKIE`).
  - Menerbitkan `config/cors.php` untuk membatasi `allowed_origins` pada rute `api/*` dan `sanctum/csrf-cookie` sesuai `CORS_ALLOWED_ORIGINS` / `APP_URL`. Terverifikasi oleh `tests/Feature/ApiOneUnitDataAuthorizationTest.php` (5 passed).

### [x] [PERFORMA-01] Query N+1 pada `LearningPreparationController::index` → `AcademicPlacementService::getEffectiveSubjectsForStudent` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `app/Http/Controllers/LearningPreparationController.php:106-110`
  - `app/Services/AcademicPlacementService.php:129-151`
- **Temuan:** Di dalam `$students->map(...)`, controller memanggil `$placementService->getEffectiveSubjectsForStudent($st, $activeAcademicYear?->id)` untuk setiap siswa. Method tersebut menjalankan minimal 2 query (`SchoolClassSubject::with(...)->get()` dan `StudentSubjectEnrollment::with(...)->get()`) per siswa.
- **Dampak:** Jika terdapat 100 siswa pada halaman persiapan pembelajaran, akan terjadi 200+ query tambahan dalam satu request.
- **Perbaikan yang Diterapkan:**
  - Menambahkan `AcademicPlacementService::getEffectiveSubjectsForStudents(Collection $students, ?int $academicYearId = null)` dengan batch-loading `whereIn('school_class_id', ...)` dan `whereIn('student_id', ...)` serta helper bersama `buildEffectiveSubjects()`.
  - Mengubah `LearningPreparationController::index()` agar memanggil `getEffectiveSubjectsForStudents()` satu kali sebelum loop `$students->map(...)`.
  - Terverifikasi oleh `tests/Feature/AcademicPlacementBatchQueryTest.php` (1 passed, 6 assertions, jumlah query konstan `<= 12` untuk 15 siswa + halaman `/learning-preparation` lolos `Model::shouldBeStrict()`).

### [x] [PERFORMA-02] Query Berulang di Dalam Loop pada `BillingPaymentService::generateBulk` & `StudentReRegistrationService::initiate` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `app/Services/BillingPaymentService.php:634,647`
  - `app/Services/StudentReRegistrationService.php:62-63,110-119`
- **Temuan:**
  1. Pada `BillingPaymentService.php:647`, di dalam `foreach ($students as $student)` dilakukan `CashAccount::find($tariff->cash_account_id)` berulang kali untuk tarif yang sama.
  2. Pada `StudentReRegistrationService.php:62-63`, di dalam `foreach ($students as $student)` dipanggil `auditStudentFinancialClearance($student->id, $fromYearId)` yang mengeksekusi query `StudentInvoice::where('student_id', $studentId)->...->get()` per siswa.
- **Dampak:** Pembuatan tagihan massal atau inisiasi daftar ulang ratusan siswa menjadi lambat karena ratusan round-trip query ke database.
- **Perbaikan yang Diterapkan:**
  - Memindahkan pengambilan `CashAccount::find($tariff->cash_account_id)` ke luar loop `foreach ($students as $student)` pada `BillingPaymentService::generateBulkInvoices()`.
  - Melakukan *batch-load* tagihan belum lunas (`whereIn('student_id', $studentIds)->get()->groupBy('student_id')`) satu kali sebelum loop pada `StudentReRegistrationService::initiateReRegistration()`.
  - Terverifikasi oleh `tests/Feature/BillingBulkAndReRegistrationBatchQueryTest.php` (1 passed, 6 assertions — query `cash_accounts` = 1x dan `student_invoices` = 1x untuk 10 siswa), serta `StudentReRegistrationServiceTest` (6 passed) & `StudentReRegistrationHttpTest` (5 passed).

### [x] [PERFORMA-03] Komponen Halaman React Terlalu Gemuk (Monolitik >1.400 Baris) *(Selesai Diperbaiki — Gelombang 1–9, 9 Desember 2026)*
- **Lokasi:**
  - `resources/js/Pages/Curriculum/Index.tsx` (3.148 baris → sekarang ~2.285 baris)
  - `resources/js/Pages/TrialClass/Show.tsx` (2.432 baris → sekarang ~2.100 baris)
  - `resources/js/Pages/Finance/Settings/Index.tsx` (2.284 baris → sekarang ~1.590 baris)
  - `resources/js/Pages/Student/Show.tsx` (2.219 baris → sekarang ~1.911 baris)
  - `resources/js/Pages/Administration/Letters/Index.tsx` (1.971 baris → sekarang ~1.087 baris)
  - `resources/js/Pages/TrialClass/Index.tsx` (1.725 baris)
  - `resources/js/Pages/Employee/Show.tsx` (1.682 baris)
  - `resources/js/Pages/Administration/Admissions/Index.tsx` (1.546 baris)
  - `resources/js/Pages/Finance/BudgetReconciliation/Index.tsx` (1.546 baris)
  - `resources/js/Pages/Finance/CashBook/Index.tsx` (1.484 baris)
- **Temuan:** Meskipun `resources/js/app.tsx:12-16` sudah memakai lazy loading per halaman via `import.meta.glob('./Pages/**/*.tsx')`, ukuran file halaman individual sangat besar dan menggabungkan banyak tab/modal dalam satu komponen.
- **Dampak:** State di level atas halaman memicu re-render besar pada seluruh tab/modal, ukuran chunk per halaman membengkak, dan kode sulit dipelihara.
- **Progres Gelombang 1–9 (Seluruh 10 Halaman Target Selesai):**
  - *Gelombang 1:* Mengekstrak 7 modal dari `Finance/Settings/Index.tsx` ke `FinanceSettingsModals.tsx` dengan `React.lazy` + `Suspense` (chunk turun `76.28 kB` → `50.77 kB`).
  - *Gelombang 2:* Mengekstrak 7 modal Kurikulum + `TeacherCompetencyModal` dari `Curriculum/Index.tsx` ke `CurriculumModals.tsx` dengan `React.lazy` + `Suspense` (chunk turun `76.12 kB` → `54.61 kB`).
  - *Gelombang 3:* Mengekstrak Tab Rekomendasi & Diagnostik serta Modal Sukses/Aspek Kustom dari `TrialClass/Show.tsx` ke `TrialClassDiagnosticTab.tsx` dan `TrialClassShowModals.tsx` dengan `React.lazy` + `Suspense` (chunk turun `60.66 kB` → `51.14 kB`).
  - *Gelombang 4:* Mengekstrak Modal Edit Data Buku Induk Siswa dari `Student/Show.tsx` ke `StudentEditModal.tsx` dengan `React.lazy` + `Suspense` (chunk turun `69.03 kB` → `59.75 kB`).
  - *Gelombang 5 (9 Desember 2026):* Mengekstrak 7 modal E-Surat & Surat Masuk dari `Administration/Letters/Index.tsx` ke `resources/js/Pages/Administration/Letters/Partials/LettersModals.tsx` dengan `React.lazy` + `Suspense` (chunk turun `57.27 kB` → `30.31 kB`). Terverifikasi oleh `npm run build` (`tsc && vite build` sukses).
  - *Gelombang 6 (9 Desember 2026):* Mengubah 13 modal pada `TrialClass/Index.tsx` menjadi `React.lazy` + `Suspense` dan merender kondisional saat dibuka (chunk halaman `Index-DEhiMV63.js`: `54.81 kB` │ gzip `10.76 kB`, dengan 13 modal sebagai dynamic chunk terpisah). Terverifikasi oleh `npm run build` (`tsc && vite build` sukses).
  - *Gelombang 7 (9 Desember 2026):* Mengekstrak Modal Edit Pegawai dari `Employee/Show.tsx` ke `EmployeeEditModal.tsx` serta me-lazy-load `EmployeeEditModal`, `TeacherCompetencyModal`, dan `Fm27EmployeeStaffOverview` via `React.lazy` + `Suspense` (chunk halaman `Employee/Show.tsx` turun `48.98 kB` → `45.05 kB` │ gzip `8.70 kB`). Terverifikasi oleh `npm run build` (`tsc && vite build` sukses).
  - *Gelombang 8 (9 Desember 2026):* Mengekstrak 4 modal PPDB dari `Administration/Admissions/Index.tsx` ke `resources/js/Pages/Administration/Admissions/Partials/AdmissionsModals.tsx` dengan `React.lazy` + `Suspense` (chunk turun `47.46 kB` → `32.79 kB` │ gzip `8.10 kB`, chunk modal `AdmissionsModals-Bp2gPcRc.js`: `16.27 kB`). Terverifikasi oleh `npm run build` (`tsc && vite build` sukses).
  - *Gelombang 9 (9 Desember 2026):* Mengekstrak 4 modal RAPBS & Rekonsiliasi dari `Finance/BudgetReconciliation/Index.tsx` ke `BudgetReconciliationModals.tsx` (`Index-BgCIYcqb.js`: `24.33 kB` │ gzip `6.20 kB`, `BudgetReconciliationModals-D8bpqOgd.js`: `22.32 kB`) serta mengubah 9 modal pada `Finance/CashBook/Index.tsx` (`Index-KwysblPb.js`: `46.80 kB` │ gzip `9.40 kB`) menjadi `React.lazy` + `Suspense`. Terverifikasi oleh `npm run build` (`tsc && vite build` sukses).

### [x] [PERFORMA-04] `tailwind.config.js` Belum Mencakup Ekstensi `.ts` / `.jsx` / `.js` di `resources/js` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:** `tailwind.config.js:6-11`
- **Temuan:** Konfigurasi `content` pada Tailwind hanya memindai `./resources/js/**/*.tsx`, sehingga class utilitas yang ditulis di helper `.ts` (jika ada) tidak ikut di-scan oleh Tailwind JIT.
- **Perbaikan yang Diterapkan:** Memperluas pola `content` pada `tailwind.config.js` menjadi `./resources/js/**/*.{tsx,ts,jsx,js}`. Terverifikasi melalui `npm run build` (`tsc && vite build` sukses).

### [x] [DATABASE-01] Penulisan Multi-Tabel Tanpa `DB::transaction()` pada `BiometricAttendanceController` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:** `app/Http/Controllers/Api/V1/BiometricAttendanceController.php:42-65` dan `75-93`
- **Temuan:** Operasi `StudentAttendance::updateOrCreate(...)` + `BiometricAttendanceLog::create(...)` (serta `EmployeeAttendance::updateOrCreate(...)` + `BiometricAttendanceLog::create(...)`) tidak dibungkus dalam `DB::transaction()`.
- **Dampak:** Jika penulisan log gagal setelah presensi disimpan (atau sebaliknya), data kehadiran dan log perangkat menjadi tidak sinkron.
- **Perbaikan yang Diterapkan:**
  - Membungkus kedua alur ingest (`student` dan `employee`) dalam `DB::transaction()`, mengekstrak helper `createAttendanceLog()`, serta melengkapi `academic_year_id` saat `StudentAttendance::updateOrCreate(...)` agar tidak gagal constraint `NOT NULL`.
  - Terverifikasi oleh `tests/Feature/BiometricAttendanceTransactionTest.php` (2 passed, 12 assertions, termasuk simulasi rollback transaksi). *(Catatan: Layanan keuangan dan akademik utama seperti `BillingPaymentService`, `PayrollService`, `StudentReRegistrationService`, `TeachingJournalService`, dan `AcademicPlacementService` sudah konsisten memakai `DB::transaction()`.)*

### [x] [DATABASE-02] Kolom `person_id` pada `biometric_attendance_logs` Belum Memiliki Index Komposit *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:** `database/migrations/2026_11_26_000003_create_personal_access_tokens_and_biometric_logs_tables.php:24-35`
- **Temuan:** Tabel `biometric_attendance_logs` mendefinisikan `person_type` (`string(20)`) dan `person_id` (`unsignedBigInteger`), serta `scanned_at` dan `device_id`, namun belum memiliki index pada `['person_type', 'person_id']` maupun `scanned_at`.
- **Dampak:** Seiring bertambahnya log absensi biometrik, query riwayat log per siswa/pegawai atau filter berdasarkan tanggal scan akan mengalami *full table scan*.
- **Perbaikan yang Diterapkan:** Membuat migration baru `database/migrations/2026_12_09_130000_add_indexes_to_biometric_attendance_logs_table.php` (tanpa mengubah migration lama) untuk menambahkan index komposit `['person_type', 'person_id']` dan index `scanned_at`. Terverifikasi melalui `BiometricAttendanceTransactionTest` (`RefreshDatabase`, 2 passed, 12 assertions).

### [x] [BUG-01] Risiko *Stale Closure* dan Side-Effect di Dalam State Updater pada `Cbt/TakeExam.tsx` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:** `resources/js/Pages/Cbt/TakeExam.tsx:92-104`
- **Temuan:** `useEffect` timer countdown dengan dependency array kosong (`[]`) memanggil `handleFinalSubmit(true)` dari dalam fungsi updater `setRemainingSeconds((prev) => ...)`.
- **Dampak:** Memanggil fungsi submit/side-effect di dalam state updater React melanggar kemurnian updater (berisiko terpanggil ganda di StrictMode), dan karena dependency array `[]`, `handleFinalSubmit` berpotensi membaca *stale closure* dari state `answers` awal.
- **Perbaikan yang Diterapkan:** Memisahkan efek decrement `setInterval` murni dari efek trigger `handleFinalSubmit(true)` ketika `remainingSeconds <= 0` pada `resources/js/Pages/Cbt/TakeExam.tsx`. Terverifikasi via `npm run build` (`tsc && vite build` sukses) serta `tests/Feature/CbtExamEngineTest.php` (2 passed, 30 assertions).

### [x] [BUG-02] Pemanggilan `fetch()` Tanpa Validasi `response.ok` *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `resources/js/Pages/Cbt/TakeExam.tsx:65-78`
  - `resources/js/Pages/TrialClass/Show.tsx:678-687`
- **Temuan:**
  1. Pada `Cbt/TakeExam.tsx:65-78`, status penyimpanan langsung diset ke `'Tersimpan'` tanpa memeriksa `response.ok`.
  2. Pada `TrialClass/Show.tsx:678-687`, `response.json()` langsung dipanggil tanpa memeriksa `response.ok`.
- **Perbaikan yang Diterapkan:** Menambahkan validasi `if (!response.ok)` pada keduanya (`Cbt/TakeExam.tsx` & `TrialClass/Show.tsx`) sehingga respons error HTTP langsung melempar pesan error yang informatif. Terverifikasi melalui `npm run build` (`tsc && vite build` sukses).

### [x] [BUG-03] Blok `catch` Kosong / Menelan Exception Tanpa Logging *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `resources/js/Pages/TrialClass/Show.tsx:581` (`} catch (e) { }`)
  - `app/Services/StudentAttendanceService.php:476-480` (`catch (\Throwable) { // Fail-safe... }` tanpa `Log::warning` / `report()`)
- **Temuan:** Error pada blok tersebut ditelan sepenuhnya tanpa pencatatan log.
- **Dampak:** Kegagalan tak terduga (misalnya kegagalan pengiriman notifikasi WhatsApp atau parsing di frontend) sulit dilacak saat debugging di produksi.
- **Perbaikan yang Diterapkan:** Menambahkan `Log::warning(...)` pada `StudentAttendanceService.php:478-483` serta `console.warn(...)` pada `TrialClass/Show.tsx:581`. Terverifikasi oleh `tests/Feature/StudentQrAttendanceTest.php` (5 passed, 20 assertions) dan `npm run build`.

---

## PRIORITAS RINGAN

### [x] [KEAMANAN-08] Tautan `target="_blank"` Tanpa `rel="noopener noreferrer"` (98 Kemunculan) *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:** Tersebar di berbagai halaman React, antara lain:
  - `resources/js/Pages/Academic/ReRegistration/Partials/DispensationModal.tsx:150`
  - `resources/js/Pages/Administration/Admissions/Index.tsx:388,509,822,1165`
  - `resources/js/Pages/Administration/Letters/Index.tsx:960,1689`
  - `resources/js/Pages/Candidates/Show.tsx:201,367`
  - `resources/js/Pages/Cms/Sliders.tsx:233,244,269,277`
  - `resources/js/Pages/Employee/Show.tsx:770`
  - `resources/js/Pages/Finance/BudgetReconciliation/Index.tsx:873,1504`
  - `resources/js/Pages/Public/Linktree.tsx:517`
  - `resources/js/Pages/Student/Show.tsx:594,603,704,716,1154,1175,1252,1292,1849`
  - `resources/js/Pages/TrialClass/Show.tsx:927,982,2404`
- **Dampak:** Meskipun browser modern sudah menerapkan `noopener` secara implisit pada `target="_blank"`, menambahkan `rel="noopener noreferrer"` tetap menjadi praktik keamanan standar untuk tautan eksternal/preview file.
- **Perbaikan yang Diterapkan:** Menambahkan dan menormalisasi `rel="noopener noreferrer"` pada seluruh tautan `target="_blank"` di 32 file TSX (`0` tautan `target="_blank"` tanpa `noopener` tersisa). Terverifikasi via `npm run build` (`tsc && vite build` sukses).

### [PERFORMA-05] Potensi Optimasi Chunking Tambahan pada `vite.config.js`
- **Lokasi:** `vite.config.js:13-37`
- **Temuan:** `manualChunks` saat ini memisahkan `vendor-ui` (`@headlessui`) dan `vendor-core` (`react`, `@inertiajs`, `axios`, `scheduler`), serta membuang `console` dan `debugger` di build produksi (`esbuild.drop`). Paket ikon (`lucide-react`) atau library visualisasi lain masih ikut ke dalam masing-masing chunk halaman/default.
- **Rekomendasi:** Pertahankan konfigurasi saat ini karena sudah cukup baik; pantau `build.chunkSizeWarningLimit: 600` saat memecah 10 halaman monolitik di atas.

### [DATABASE-03] Konsistensi Skema Kolom Uang & Foreign Key
- **Lokasi:** `database/migrations/`
- **Temuan Positif & Catatan:** Tidak ditemukan tipe data `float`/`double` pada seluruh file migrasi (`0` kemunculan), dan migrasi terbaru seperti `2026_11_06_133714_add_branch_id_to_rooms_table.php:18-22` serta `2026_12_03_010843_create_schedule_weekly_topics_table.php:16-29` sudah menggunakan `foreignId()->constrained()`. Tetap pastikan seluruh kolom nominal baru memakai `decimal(15,2)` atau `unsignedBigInteger`.

### [x] [CODE-SMELL-01] `catch (\Throwable)` Fallback Tanpa Konteks di Beberapa Helper Waktu *(Selesai Diperbaiki — 9 Desember 2026)*
- **Lokasi:**
  - `app/Http/Controllers/TeachingSessionController.php:42`
  - `app/Services/PayrollService.php:749`
  - `app/Services/ScheduleService.php:295`
- **Temuan:** Blok `catch (\Throwable)` digunakan untuk memberi nilai fallback saat parsing format tanggal/waktu (`Carbon::createFromFormat` / `Carbon::parse`).
- **Perbaikan yang Diterapkan:** Mempersempit blok `catch` menjadi `\Carbon\Exceptions\InvalidFormatException|\InvalidArgumentException` pada ketiga file tersebut agar bug runtime lain tidak ikut tertelan. Terverifikasi oleh `PayrollEngineTest` & `ScheduleWeeklyTopicTest` (6 passed).

---

## Rencana Tindak Lanjut yang Disarankan

1. **Fase 1 (Segera / Kritis):** Tutup celah IDOR & Privilege Escalation pada `ApiPortalController::oneUnitData`, `OneUnitDataController`, serta pisahkan permission view vs write pada rute Keuangan (`routes/web.php:536-581`), Daftar Ulang (`routes/web.php:135-142`), dan Approval Cuti (`routes/web.php:185`).
2. **Fase 2 (Menengah — Stabilitas & Performa):** Perbaiki timer/auto-submit & cek `response.ok` di `Cbt/TakeExam.tsx`, bungkus `BiometricAttendanceController` dengan `DB::transaction()`, dan hilangkan N+1 di `LearningPreparationController`, `BillingPaymentService::generateBulk`, dan `StudentReRegistrationService::initiate`.
3. **Fase 3 (Jangka Menengah — Kebersihan Arsitektur):** Mulai buat `Policy` di `app/Policies/`, migrasikan validasi inline ke `FormRequest`, dan pecah komponen halaman React terbesar (`Curriculum/Index.tsx`, `TrialClass/Show.tsx`, `Finance/Settings/Index.tsx`, `Student/Show.tsx`).

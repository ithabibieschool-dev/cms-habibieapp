<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAlumniProfileRequest;
use App\Http\Requests\StoreCalendarEventRequest;
use App\Http\Requests\StoreFacilityBookingRequest;
use App\Http\Requests\StorePurchaseOrderRequest;
use App\Http\Requests\StoreStudentMedicalRecordRequest;
use App\Http\Requests\StoreTeacherSubstitutionRequest;
use App\Http\Requests\UpdateFacilityBookingStatusRequest;
use App\Http\Requests\UpdatePurchaseOrderStatusRequest;
use App\Models\AlumniProfile;
use App\Models\Employee;
use App\Models\FacilityBooking;
use App\Models\PurchaseOrder;
use App\Models\Room;
use App\Models\SchoolCalendarEvent;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\StudentMedicalRecord;
use App\Models\Subject;
use App\Models\TeacherSubstitution;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OperationalHubController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('OperationalHub/Index', [
            'calendarEvents' => SchoolCalendarEvent::orderBy('start_date')->get(),
            'substitutions' => TeacherSubstitution::with(['absentTeacher:id,name', 'substituteTeacher:id,name', 'schoolClass:id,name', 'subject:id,name'])
                ->latest('substitute_date')
                ->get(),
            'medicalRecords' => StudentMedicalRecord::with(['student:id,name,nis,blood_type', 'recorder:id,name'])
                ->latest('record_date')
                ->get(),
            'alumni' => AlumniProfile::orderByDesc('graduation_year')->orderBy('name')->get(),
            'facilityBookings' => FacilityBooking::with(['room:id,name,code', 'booker:id,name'])
                ->latest('booking_date')
                ->get(),
            'purchaseOrders' => PurchaseOrder::latest('order_date')->get(),
            'teachers' => Employee::where('is_active', true)->where('type', 'guru')->orderBy('name')->get(['id', 'name']),
            'students' => Student::where('status', 'aktif')->orderBy('name')->get(['id', 'name', 'nis']),
            'graduatedStudents' => Student::where('status', 'lulus')->orderBy('name')->get(['id', 'name', 'nis']),
            'classes' => SchoolClass::orderBy('name')->get(['id', 'name']),
            'subjects' => Subject::orderBy('name')->get(['id', 'name']),
            'rooms' => Room::where('is_active', true)->orderBy('name')->get(['id', 'name', 'code']),
        ]);
    }

    public function storeEvent(StoreCalendarEventRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        SchoolCalendarEvent::create([...$validated, 'created_by' => $request->user()->id]);

        return back()->with('success', 'Agenda kalender sekolah berhasil ditambahkan.');
    }

    public function destroyEvent(SchoolCalendarEvent $event): RedirectResponse
    {
        $event->delete();
        return back()->with('success', 'Agenda kalender dihapus.');
    }

    public function storeSubstitution(StoreTeacherSubstitutionRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        TeacherSubstitution::create([...$validated, 'assigned_by' => $request->user()->id]);

        return back()->with('success', 'Penugasan guru pengganti berhasil disimpan.');
    }

    public function storeMedicalRecord(StoreStudentMedicalRecordRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        StudentMedicalRecord::create([...$validated, 'recorded_by' => $request->user()->id]);

        return back()->with('success', 'Catatan rekam medis siswa berhasil disimpan.');
    }

    public function storeAlumni(StoreAlumniProfileRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        AlumniProfile::create($validated);

        return back()->with('success', 'Profil alumni berhasil ditambahkan ke direktori.');
    }

    public function storeBooking(StoreFacilityBookingRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        FacilityBooking::create([...$validated, 'booked_by' => $request->user()->id, 'status' => 'pending']);

        return back()->with('success', 'Reservasi fasilitas berhasil diajukan.');
    }

    public function updateBookingStatus(UpdateFacilityBookingStatusRequest $request, FacilityBooking $booking): RedirectResponse
    {
        $validated = $request->validated();
        $booking->update($validated);
        return back()->with('success', 'Status reservasi fasilitas diperbarui.');
    }

    public function storePurchaseOrder(StorePurchaseOrderRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        PurchaseOrder::create([
            ...$validated,
            'po_number' => 'PO-' . now()->format('Ymd') . '-' . str_pad((string) (PurchaseOrder::count() + 1), 3, '0', STR_PAD_LEFT),
            'status' => 'ordered',
            'created_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Purchase Order (PO) vendor berhasil dibuat.');
    }

    public function updatePurchaseOrderStatus(UpdatePurchaseOrderStatusRequest $request, PurchaseOrder $purchaseOrder): RedirectResponse
    {
        $validated = $request->validated();
        $purchaseOrder->update($validated);
        return back()->with('success', 'Status Purchase Order diperbarui.');
    }
}

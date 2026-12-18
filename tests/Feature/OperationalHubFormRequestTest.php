<?php

namespace Tests\Feature;

use App\Models\FacilityBooking;
use App\Models\PurchaseOrder;
use App\Models\Room;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class OperationalHubFormRequestTest extends TestCase
{
    use RefreshDatabase;

    protected User $staffUser;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('governance.operations');
        $role = Role::findOrCreate('Kepala TU');
        $role->givePermissionTo(['governance.operations']);

        $this->staffUser = User::factory()->create();
        $this->staffUser->assignRole($role);
    }

    public function test_store_event_validates_and_persists_via_form_request(): void
    {
        $invalid = $this->actingAs($this->staffUser)->post(route('operational-hub.events.store'), []);
        $invalid->assertSessionHasErrors(['title', 'event_type', 'start_date']);

        $valid = $this->actingAs($this->staffUser)->post(route('operational-hub.events.store'), [
            'title' => 'Rapat Kerja Semester',
            'event_type' => 'meeting',
            'start_date' => '2026-12-20',
            'end_date' => '2026-12-21',
            'location' => 'Aula Utama',
        ]);

        $valid->assertRedirect();
        $valid->assertSessionHasNoErrors();
        $this->assertDatabaseHas('school_calendar_events', [
            'title' => 'Rapat Kerja Semester',
            'event_type' => 'meeting',
        ]);
    }

    public function test_booking_and_purchase_order_status_form_requests_validate_allowed_values(): void
    {
        $room = Room::create([
            'name' => 'Aula Utama',
            'code' => 'AUL-01',
            'type' => 'aula',
            'capacity' => 100,
            'is_active' => true,
        ]);

        $bookingRes = $this->actingAs($this->staffUser)->post(route('operational-hub.bookings.store'), [
            'room_id' => $room->id,
            'title' => 'Seminar Parenting',
            'booking_date' => '2026-12-22',
            'start_time' => '08:00',
            'end_time' => '11:00',
        ]);
        $bookingRes->assertRedirect();
        $bookingRes->assertSessionHasNoErrors();

        $booking = FacilityBooking::firstOrFail();

        $invalidStatus = $this->actingAs($this->staffUser)->patch(
            route('operational-hub.bookings.status', $booking->id),
            ['status' => 'unknown']
        );
        $invalidStatus->assertSessionHasErrors(['status']);

        $validStatus = $this->actingAs($this->staffUser)->patch(
            route('operational-hub.bookings.status', $booking->id),
            ['status' => 'approved']
        );
        $validStatus->assertRedirect();
        $this->assertEquals('approved', $booking->fresh()->status);

        $poRes = $this->actingAs($this->staffUser)->post(route('operational-hub.po.store'), [
            'vendor_name' => 'CV Alat Tulis',
            'order_date' => '2026-12-10',
            'total_amount' => 1500000,
            'items_summary' => 'Spidol & Kertas HVS',
        ]);
        $poRes->assertRedirect();
        $po = PurchaseOrder::firstOrFail();

        $poStatusRes = $this->actingAs($this->staffUser)->patch(
            route('operational-hub.po.status', $po->id),
            ['status' => 'received']
        );
        $poStatusRes->assertRedirect();
        $this->assertEquals('received', $po->fresh()->status);
    }
}

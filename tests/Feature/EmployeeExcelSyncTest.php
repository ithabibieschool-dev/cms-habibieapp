<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\User;
use App\Services\EmployeeExcelSyncService;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class EmployeeExcelSyncTest extends TestCase
{
    use RefreshDatabase;

    private User $kepalaTu;
    private User $teacherUser;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->kepalaTu = User::factory()->create(['name' => 'Kepala TU']);
        $this->kepalaTu->assignRole('Kepala TU');

        $this->teacherUser = User::factory()->create(['name' => 'Guru Biasa']);
        $this->teacherUser->assignRole('Guru');
    }

    public function test_kepala_tu_can_download_template_and_export_employees(): void
    {
        Employee::create([
            'nip' => '19870001',
            'name' => 'Ustadz Budi',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'is_active' => true,
        ]);

        $this->actingAs($this->kepalaTu)
            ->get(route('employees.import.template'))
            ->assertOk()
            ->assertHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        $this->actingAs($this->kepalaTu)
            ->get(route('employees.import.template', ['mode' => 'export']))
            ->assertOk();
    }

    public function test_unauthorized_user_cannot_sync_employees(): void
    {
        $csvContent = implode(',', EmployeeExcelSyncService::TEMPLATE_COLUMNS) . "\n";
        $file = UploadedFile::fake()->createWithContent('emp.csv', $csvContent);

        $this->actingAs($this->teacherUser)
            ->post(route('employees.import.sync'), ['file' => $file])
            ->assertForbidden();
    }

    public function test_preview_and_sync_creates_updates_and_catches_unique_conflicts(): void
    {
        $empA = Employee::create([
            'nip' => '111111',
            'nuptk' => '999001',
            'name' => 'Pegawai A',
            'gender' => 'L',
            'type' => 'guru',
            'employment_status' => 'tetap',
            'email' => 'a@sekolah.sch.id',
            'is_active' => true,
        ]);

        Employee::create([
            'nip' => '222222',
            'nuptk' => '999002',
            'name' => 'Pegawai B',
            'gender' => 'P',
            'type' => 'staf',
            'employment_status' => 'kontrak',
            'email' => 'b@sekolah.sch.id',
            'is_active' => true,
        ]);

        $colMap = array_flip(EmployeeExcelSyncService::TEMPLATE_COLUMNS);
        $csvContent = implode(',', EmployeeExcelSyncService::TEMPLATE_COLUMNS) . "\n";

        // Baris 2: update Pegawai A (cocok via NIP)
        $r1 = array_fill(0, count(EmployeeExcelSyncService::TEMPLATE_COLUMNS), '');
        $r1[$colMap['nip']] = '111111';
        $r1[$colMap['name']] = 'Pegawai A Updated';
        $r1[$colMap['phone']] = '081299998888';
        $csvContent .= implode(',', $r1) . "\n";

        // Baris 3: Pegawai C baru
        $r2 = array_fill(0, count(EmployeeExcelSyncService::TEMPLATE_COLUMNS), '');
        $r2[$colMap['nip']] = '333333';
        $r2[$colMap['name']] = 'Pegawai C Baru';
        $r2[$colMap['gender']] = 'P';
        $r2[$colMap['type']] = 'guru';
        $r2[$colMap['employment_status']] = 'honorer';
        $r2[$colMap['email']] = 'c@sekolah.sch.id';
        $csvContent .= implode(',', $r2) . "\n";

        // Baris 4: duplikat NIP '333333' dengan baris 3
        $r3 = array_fill(0, count(EmployeeExcelSyncService::TEMPLATE_COLUMNS), '');
        $r3[$colMap['nip']] = '333333';
        $r3[$colMap['name']] = 'Pegawai D Duplikat';
        $csvContent .= implode(',', $r3) . "\n";

        $file = UploadedFile::fake()->createWithContent('sync-emp.csv', $csvContent);

        $preview = $this->actingAs($this->kepalaTu)
            ->postJson(route('employees.import.preview'), ['file' => $file, 'match_by' => 'auto']);

        $preview->assertOk()
            ->assertJsonPath('summary.will_update', 1)
            ->assertJsonPath('summary.will_create', 1)
            ->assertJsonPath('summary.error_count', 1)
            ->assertJsonPath('rows.0.action', 'update')
            ->assertJsonPath('rows.1.action', 'create')
            ->assertJsonPath('rows.2.action', 'error');

        $sync = $this->actingAs($this->kepalaTu)
            ->post(route('employees.import.sync'), ['file' => $file, 'match_by' => 'auto']);

        $sync->assertRedirect()->assertSessionHas('success');

        $this->assertDatabaseHas('employees', [
            'id' => $empA->id,
            'name' => 'Pegawai A Updated',
            'phone' => '081299998888',
        ]);
        $this->assertDatabaseHas('employees', [
            'nip' => '333333',
            'name' => 'Pegawai C Baru',
            'employment_status' => 'honorer',
        ]);
        $this->assertDatabaseMissing('employees', [
            'name' => 'Pegawai D Duplikat',
        ]);
    }
}

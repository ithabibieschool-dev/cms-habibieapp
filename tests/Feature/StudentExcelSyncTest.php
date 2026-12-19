<?php

namespace Tests\Feature;

use App\Models\Student;
use App\Models\User;
use App\Services\StudentExcelSyncService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class StudentExcelSyncTest extends TestCase
{
    use RefreshDatabase;

    protected User $staffUser;
    protected User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('students.view', 'web');
        Permission::findOrCreate('students.manage', 'web');

        $role = Role::findOrCreate('Kepala TU', 'web');
        $role->givePermissionTo(['students.view', 'students.manage']);

        $this->staffUser = User::factory()->create();
        $this->staffUser->assignRole($role);

        $this->regularUser = User::factory()->create();
    }

    public function test_authorized_user_can_download_excel_template_and_export_data(): void
    {
        Student::create([
            'nisn' => '0099887766',
            'name' => 'Siswa Eksisting',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $templateRes = $this->actingAs($this->staffUser)->get(route('students.import.template'));
        $templateRes->assertOk();
        $templateRes->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

        $exportRes = $this->actingAs($this->staffUser)->get(route('students.import.template', ['mode' => 'export']));
        $exportRes->assertOk();
        $exportRes->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    }

    public function test_can_sync_new_and_existing_students_from_uploaded_xlsx(): void
    {
        $existing = Student::create([
            'nisn' => '0011223344',
            'nis' => '2026001',
            'name' => 'Nama Lama',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'status' => 'belum_ada_kelas',
        ]);

        // Buat file .xlsx valid menggunakan StudentExcelSyncService via reflection atau CSV + XLSX
        $csvContent = implode(',', StudentExcelSyncService::TEMPLATE_COLUMNS) . "\n";
        // Baris 1: update existing by nisn
        $rowUpdate = array_fill(0, count(StudentExcelSyncService::TEMPLATE_COLUMNS), '');
        $colMap = array_flip(StudentExcelSyncService::TEMPLATE_COLUMNS);
        $rowUpdate[$colMap['nisn']] = '0011223344';
        $rowUpdate[$colMap['name']] = 'Nama Sudah Diperbarui';
        $rowUpdate[$colMap['nipd']] = 'NIPD-999';
        $rowUpdate[$colMap['previous_school']] = 'SDN 02 Bandung';
        $csvContent .= implode(',', $rowUpdate) . "\n";

        // Baris 2: create new student
        $rowNew = array_fill(0, count(StudentExcelSyncService::TEMPLATE_COLUMNS), '');
        $rowNew[$colMap['nisn']] = '0055667788';
        $rowNew[$colMap['name']] = 'Siswa Baru Dari Excel';
        $rowNew[$colMap['gender']] = 'P';
        $rowNew[$colMap['birth_date']] = '2014-08-17';
        $rowNew[$colMap['learning_type']] = 'homeschooling';
        $rowNew[$colMap['father_name']] = 'Ayah Baru';
        $rowNew[$colMap['father_education']] = 'D4 / S1';
        $csvContent .= implode(',', $rowNew) . "\n";

        $file = UploadedFile::fake()->createWithContent('sync-siswa.csv', $csvContent);

        // Preview terlebih dahulu (tidak boleh mengubah DB)
        $previewRes = $this->actingAs($this->staffUser)
            ->postJson(route('students.import.preview'), ['file' => $file]);

        $previewRes->assertOk()
            ->assertJsonPath('file_info.name', 'sync-siswa.csv')
            ->assertJsonPath('summary.total_rows', 2)
            ->assertJsonPath('summary.total_actionable_students', 2)
            ->assertJsonPath('summary.will_create', 1)
            ->assertJsonPath('summary.will_update', 1)
            ->assertJsonPath('rows.0.action', 'update')
            ->assertJsonPath('rows.0.matched_by', 'NISN')
            ->assertJsonPath('rows.1.action', 'create')
            ->assertJsonStructure([
                'file_info' => ['name', 'size_bytes', 'extension', 'detected_columns', 'unknown_columns'],
                'rows' => [['filled_fields']],
            ]);

        // Pastikan DB belum berubah sebelum sinkronisasi dikonfirmasi
        $this->assertDatabaseHas('students', [
            'id' => $existing->id,
            'name' => 'Nama Lama',
        ]);
        $this->assertDatabaseMissing('students', ['nisn' => '0055667788']);

        $response = $this->actingAs($this->staffUser)
            ->post(route('students.import.sync'), ['file' => $file]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('students', [
            'id' => $existing->id,
            'name' => 'Nama Sudah Diperbarui',
            'nipd' => 'NIPD-999',
            'previous_school' => 'SDN 02 Bandung',
        ]);

        $this->assertDatabaseHas('students', [
            'nisn' => '0055667788',
            'name' => 'Siswa Baru Dari Excel',
            'gender' => 'P',
            'learning_type' => 'homeschooling',
            'father_name' => 'Ayah Baru',
            'father_education' => 'D4 / S1',
        ]);
    }

    public function test_unauthorized_user_cannot_sync_excel(): void
    {
        $file = UploadedFile::fake()->create('test.csv', 10);

        $response = $this->actingAs($this->regularUser)
            ->post(route('students.import.sync'), ['file' => $file]);

        $response->assertForbidden();
    }

    public function test_can_preview_and_sync_using_custom_match_by_column(): void
    {
        $existing = Student::create([
            'name' => 'Khadijah Azzahra',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'status' => 'belum_ada_kelas',
        ]);

        $csvContent = implode(',', StudentExcelSyncService::TEMPLATE_COLUMNS) . "\n";
        $row = array_fill(0, count(StudentExcelSyncService::TEMPLATE_COLUMNS), '');
        $colMap = array_flip(StudentExcelSyncService::TEMPLATE_COLUMNS);
        $row[$colMap['name']] = 'Khadijah Azzahra';
        $row[$colMap['nisn']] = '0088776655';
        $row[$colMap['previous_school']] = 'TK Islam Terpadu';
        $csvContent .= implode(',', $row) . "\n";

        $file = UploadedFile::fake()->createWithContent('match-name.csv', $csvContent);

        // Dengan auto (NISN), karena nisn baru tidak ada di DB -> terdeteksi create
        $autoPreview = $this->actingAs($this->staffUser)
            ->postJson(route('students.import.preview'), ['file' => $file, 'match_by' => 'auto']);
        $autoPreview->assertOk()->assertJsonPath('rows.0.action', 'create');

        // Dengan match_by=name -> cocok dengan siswa eksisting dan melakukan update
        $namePreview = $this->actingAs($this->staffUser)
            ->postJson(route('students.import.preview'), ['file' => $file, 'match_by' => 'name']);
        $namePreview->assertOk()
            ->assertJsonPath('rows.0.action', 'update')
            ->assertJsonPath('rows.0.matched_by', 'Nama');

        $this->actingAs($this->staffUser)
            ->post(route('students.import.sync'), ['file' => $file, 'match_by' => 'name'])
            ->assertRedirect();

        $this->assertDatabaseHas('students', [
            'id' => $existing->id,
            'nisn' => '0088776655',
            'previous_school' => 'TK Islam Terpadu',
        ]);
    }

    public function test_detects_duplicate_nis_and_nisn_conflicts_without_crashing(): void
    {
        $studentA = Student::create([
            'nisn' => '3138896475',
            'nis' => '11111111',
            'name' => 'Siswa A',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        Student::create([
            'nisn' => '9999999999',
            'nis' => '22928281',
            'name' => 'Siswa B',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'status' => 'aktif',
        ]);

        $csvContent = implode(',', StudentExcelSyncService::TEMPLATE_COLUMNS) . "\n";
        $colMap = array_flip(StudentExcelSyncService::TEMPLATE_COLUMNS);

        // Baris 2: cocok dengan Siswa A via NISN, tapi mencoba memakai NIS milik Siswa B
        $row1 = array_fill(0, count(StudentExcelSyncService::TEMPLATE_COLUMNS), '');
        $row1[$colMap['nisn']] = '3138896475';
        $row1[$colMap['nis']] = '22928281';
        $row1[$colMap['name']] = 'Siswa A';
        $csvContent .= implode(',', $row1) . "\n";

        // Baris 3: siswa baru valid
        $row2 = array_fill(0, count(StudentExcelSyncService::TEMPLATE_COLUMNS), '');
        $row2[$colMap['nisn']] = '5555555555';
        $row2[$colMap['nis']] = '33333333';
        $row2[$colMap['name']] = 'Siswa C Baru';
        $csvContent .= implode(',', $row2) . "\n";

        // Baris 4: siswa baru dengan NIS duplikat dari baris 3
        $row3 = array_fill(0, count(StudentExcelSyncService::TEMPLATE_COLUMNS), '');
        $row3[$colMap['nisn']] = '6666666666';
        $row3[$colMap['nis']] = '33333333';
        $row3[$colMap['name']] = 'Siswa D Duplikat';
        $csvContent .= implode(',', $row3) . "\n";

        $file = UploadedFile::fake()->createWithContent('conflict.csv', $csvContent);

        $preview = $this->actingAs($this->staffUser)
            ->postJson(route('students.import.preview'), ['file' => $file, 'match_by' => 'auto']);

        $preview->assertOk()
            ->assertJsonPath('summary.will_create', 1)
            ->assertJsonPath('summary.will_update', 0)
            ->assertJsonPath('summary.error_count', 2)
            ->assertJsonPath('rows.0.action', 'error')
            ->assertJsonPath('rows.1.action', 'create')
            ->assertJsonPath('rows.2.action', 'error');

        $syncResponse = $this->actingAs($this->staffUser)
            ->post(route('students.import.sync'), ['file' => $file, 'match_by' => 'auto']);

        $syncResponse->assertRedirect()->assertSessionHas('success');

        // Siswa A tidak berubah NIS-nya, Siswa C berhasil dibuat, Siswa D dilewati
        $this->assertDatabaseHas('students', ['id' => $studentA->id, 'nis' => '11111111']);
        $this->assertDatabaseHas('students', ['nisn' => '5555555555', 'nis' => '33333333']);
        $this->assertDatabaseMissing('students', ['nisn' => '6666666666']);
    }
}

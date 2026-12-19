<?php

namespace Tests\Feature;

use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class StudentStructuredAddressTest extends TestCase
{
    use RefreshDatabase;

    protected User $staffUser;

    protected function setUp(): void
    {
        parent::setUp();

        Permission::findOrCreate('students.view', 'web');
        Permission::findOrCreate('students.manage', 'web');

        $role = Role::findOrCreate('Kepala TU', 'web');
        $role->givePermissionTo(['students.view', 'students.manage']);

        $this->staffUser = User::factory()->create();
        $this->staffUser->assignRole($role);
    }

    public function test_region_proxy_endpoints_return_normalized_data_and_fallback_cleanly(): void
    {
        Cache::flush();

        Http::fake([
            'alamat.thecloudalert.com/api/provinsi/get/*' => Http::response([
                'status' => 200,
                'result' => [
                    ['id' => '9', 'text' => 'Jawa Barat'],
                ],
            ], 200),
            'alamat.thecloudalert.com/api/kabkota/get/*' => Http::response([], 500),
            'www.emsifa.com/api-wilayah-indonesia/api/regencies/9.json' => Http::response([
                ['id' => '3204', 'name' => 'KABUPATEN BANDUNG'],
            ], 200),
            'alamat.thecloudalert.com/api/kodepos/get/*' => Http::response([
                'status' => 200,
                'result' => [
                    ['id' => '1', 'text' => '40291'],
                ],
            ], 200),
        ]);

        $provRes = $this->actingAs($this->staffUser)->getJson(route('api.regions.provinces'));
        $provRes->assertOk()->assertJsonPath('data.0.id', '9')->assertJsonPath('data.0.name', 'Jawa Barat');

        $regRes = $this->actingAs($this->staffUser)->getJson(route('api.regions.regencies', ['province_id' => '9']));
        $regRes->assertOk()->assertJsonPath('data.0.id', '3204')->assertJsonPath('data.0.name', 'KABUPATEN BANDUNG');

        $posRes = $this->actingAs($this->staffUser)->getJson(route('api.regions.postal-codes', [
            'regency_id' => '63',
            'district_id' => '100',
        ]));
        $posRes->assertOk()->assertJsonPath('data.0.name', '40291');
    }

    public function test_can_store_and_update_student_with_structured_indonesia_address(): void
    {
        $storeResponse = $this->actingAs($this->staffUser)
            ->post(route('students.store'), [
                'name' => 'Aulia Rahman',
                'gender' => 'L',
                'nipd' => 'NIPD-2026-01',
                'kk_number' => '3204010101000009',
                'child_order' => 2,
                'siblings_count' => 3,
                'previous_school' => 'SDN 01 Cibiru',
                'weight_kg' => 38.5,
                'height_cm' => 142.0,
                'latitude' => -6.917464,
                'longitude' => 107.619123,
                'distance_to_school_km' => 3.45,
                'learning_type' => 'reguler',
                'status' => 'belum_ada_kelas',
                'address' => 'Jl. Melati No. 14',
                'province_code' => '9',
                'province_name' => 'Jawa Barat',
                'regency_code' => '63',
                'regency_name' => 'Kabupaten Bandung',
                'district_code' => '810',
                'district_name' => 'Cileunyi',
                'village_code' => '9120',
                'village_name' => 'Cibiru Wetan',
                'hamlet' => 'Dusun Sukamaju RT 03/RW 02',
                'postal_code' => '40625',
                'father_name' => 'Budi Santoso',
                'father_phone' => '081234567890',
                'father_nik' => '3204010101800001',
                'father_birth_year' => '1980',
                'father_education' => 'D4 / S1',
                'father_occupation' => 'Wiraswasta',
                'father_income' => 'Rp 5.000.000 - Rp 10.000.000',
                'mother_name' => 'Siti Aminah',
                'mother_nik' => '3204010202820002',
                'mother_birth_year' => '1982',
                'mother_education' => 'SMA / Sederajat',
                'mother_occupation' => 'Ibu Rumah Tangga',
                'mother_income' => 'Tidak Berpenghasilan',
            ]);

        $storeResponse->assertRedirect();

        $this->assertDatabaseHas('students', [
            'name' => 'Aulia Rahman',
            'nipd' => 'NIPD-2026-01',
            'kk_number' => '3204010101000009',
            'child_order' => 2,
            'siblings_count' => 3,
            'previous_school' => 'SDN 01 Cibiru',
            'weight_kg' => 38.5,
            'height_cm' => 142.0,
            'distance_to_school_km' => 3.45,
            'address' => 'Jl. Melati No. 14',
            'province_code' => '9',
            'province_name' => 'Jawa Barat',
            'regency_name' => 'Kabupaten Bandung',
            'district_name' => 'Cileunyi',
            'village_name' => 'Cibiru Wetan',
            'hamlet' => 'Dusun Sukamaju RT 03/RW 02',
            'postal_code' => '40625',
            'father_nik' => '3204010101800001',
            'father_birth_year' => '1980',
            'father_education' => 'D4 / S1',
            'father_occupation' => 'Wiraswasta',
            'father_income' => 'Rp 5.000.000 - Rp 10.000.000',
            'mother_nik' => '3204010202820002',
            'mother_birth_year' => '1982',
            'mother_education' => 'SMA / Sederajat',
            'mother_occupation' => 'Ibu Rumah Tangga',
            'mother_income' => 'Tidak Berpenghasilan',
        ]);

        $student = Student::where('name', 'Aulia Rahman')->firstOrFail();

        $updateResponse = $this->actingAs($this->staffUser)
            ->put(route('students.update', $student), [
                'name' => 'Aulia Rahman',
                'gender' => 'L',
                'nipd' => 'NIPD-2026-01',
                'kk_number' => '3204010101000009',
                'child_order' => 2,
                'siblings_count' => 3,
                'previous_school' => 'SDN 01 Cibiru',
                'weight_kg' => 38.5,
                'height_cm' => 142.0,
                'latitude' => -6.917464,
                'longitude' => 107.619123,
                'distance_to_school_km' => 3.45,
                'learning_type' => 'reguler',
                'status' => 'belum_ada_kelas',
                'address' => 'Jl. Anggrek No. 8',
                'province_code' => '10',
                'province_name' => 'Jawa Tengah',
                'regency_code' => '120',
                'regency_name' => 'Kota Semarang',
                'district_code' => '950',
                'district_name' => 'Tembalang',
                'village_code' => '9910',
                'village_name' => 'Bulusan',
                'hamlet' => 'RW 05',
                'postal_code' => '50277',
            ]);

        $updateResponse->assertRedirect();

        $this->assertDatabaseHas('students', [
            'id' => $student->id,
            'province_name' => 'Jawa Tengah',
            'regency_name' => 'Kota Semarang',
            'district_name' => 'Tembalang',
            'village_name' => 'Bulusan',
            'hamlet' => 'RW 05',
            'postal_code' => '50277',
        ]);
    }

    public function test_deleting_student_from_paginated_index_preserves_current_page(): void
    {
        $student = Student::create([
            'name' => 'Siswa Halaman Dua',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'status' => 'belum_ada_kelas',
        ]);

        $response = $this->actingAs($this->staffUser)
            ->from(route('students.index', ['page' => 2, 'status' => 'belum_ada_kelas']))
            ->delete(route('students.destroy', $student));

        $response->assertRedirect(route('students.index', ['page' => 2, 'status' => 'belum_ada_kelas']));
        $this->assertDatabaseMissing('students', ['id' => $student->id]);
    }
}

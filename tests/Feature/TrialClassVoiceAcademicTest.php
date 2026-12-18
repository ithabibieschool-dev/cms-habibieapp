<?php

namespace Tests\Feature;

use App\Models\SchoolBranch;
use App\Models\GradeLevel;
use App\Models\TrialClass;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class TrialClassVoiceAcademicTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Permission::firstOrCreate(['name' => 'admissions.manage', 'guard_name' => 'web']);
    }

    public function test_can_parse_voice_transcript_to_academic_data(): void
    {
        $branch = SchoolBranch::create([
            'name' => 'Cabang Utama',
            'code' => 'PST01',
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        $user->givePermissionTo('admissions.manage');

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0099',
            'student_name' => 'Ananda Bintang',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'parent_name' => 'Bapak Bintang',
            'parent_phone' => '081234567890',
            'status' => 'terjadwal',
        ]);

        $transcript = "Membaca level 3 sudah lancar dan memahami isi cerita. " .
            "Matematika level 2 bisa penjumlahan dan pengurangan dasar. " .
            "Menulis level 3 cukup rapi dan terarah. " .
            "Catatan akademis anak sangat suka pelajaran IPA dan sejarah. " .
            "Minat bakat les renang dan taekwondo. " .
            "Catatan sosial sangat ramah, aktif, dan mudah bergaul dengan teman.";

        $response = $this->actingAs($user)->postJson(
            route('trial-classes.parse-voice-academic', $trialClass->id),
            [
                'transcript' => $transcript,
            ]
        );

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'baca' => ['level', 'keterangan'],
                    'matematika' => ['level', 'keterangan'],
                    'tulis' => ['level', 'keterangan'],
                    'catatan_akademis',
                    'minat_bakat',
                    'catatan_sosial',
                ],
            ]);

        $data = $response->json('data');
        $this->assertEquals('level_3', $data['baca']['level']);
        $this->assertEquals('level_2', $data['matematika']['level']);
        $this->assertEquals('level_3', $data['tulis']['level']);
        $this->assertNotEmpty($data['minat_bakat']);
        $this->assertNotEmpty($data['catatan_sosial']);
    }

    public function test_can_parse_short_voice_utterance(): void
    {
        $branch = SchoolBranch::create([
            'name' => 'Cabang Singkat',
            'code' => 'SGT01',
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        $user->givePermissionTo('admissions.manage');

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0101',
            'student_name' => 'Adit Pratama',
            'gender' => 'L',
            'learning_type' => 'reguler',
            'parent_name' => 'Ibu Pratama',
            'parent_phone' => '081234567891',
            'status' => 'terjadwal',
        ]);

        $shortTranscript = "baca 3 sudah lancar, mtk 2 mandiri, tulis 3 rapi, catatan anak rajin, minat renang, sosial ramah";

        $response = $this->actingAs($user)->postJson(
            route('trial-classes.parse-voice-academic', $trialClass->id),
            [
                'transcript' => $shortTranscript,
            ]
        );

        $response->assertOk()
            ->assertJsonPath('success', true);

        $data = $response->json('data');
        $this->assertEquals('level_3', $data['baca']['level']);
        $this->assertEquals('level_2', $data['matematika']['level']);
        $this->assertEquals('level_3', $data['tulis']['level']);
        $this->assertStringContainsString('lancar', $data['baca']['keterangan']);
        $this->assertStringContainsString('mandiri', $data['matematika']['keterangan']);
        $this->assertStringContainsString('rapi', $data['tulis']['keterangan']);
        $this->assertStringContainsString('rajin', $data['catatan_akademis']);
        $this->assertStringContainsString('renang', $data['minat_bakat']);
        $this->assertStringContainsString('ramah', $data['catatan_sosial']);
    }

    public function test_voice_fields_do_not_bleed_into_each_other(): void
    {
        $branch = SchoolBranch::create([
            'name' => 'Cabang Presisi',
            'code' => 'PRS01',
            'is_active' => true,
        ]);

        $user = User::factory()->create();
        $user->givePermissionTo('admissions.manage');

        $trialClass = TrialClass::create([
            'registration_number' => 'TC-202611-0102',
            'student_name' => 'Citra Lestari',
            'gender' => 'P',
            'learning_type' => 'reguler',
            'parent_name' => 'Ibu Lestari',
            'parent_phone' => '081234567892',
            'status' => 'terjadwal',
        ]);

        // Kasus 1: Hanya menyebut Catatan Sosial
        $resp1 = $this->actingAs($user)->postJson(
            route('trial-classes.parse-voice-academic', $trialClass->id),
            ['transcript' => 'catatan sosial sangat ramah dan mudah bergaul']
        );
        $d1 = $resp1->json('data');
        $this->assertStringContainsString('sangat ramah', $d1['catatan_sosial']);
        $this->assertEmpty($d1['catatan_akademis'], 'Catatan akademis harus kosong jika user hanya menyebut catatan sosial');
        $this->assertEmpty($d1['minat_bakat'], 'Minat bakat harus kosong jika user hanya menyebut catatan sosial');

        // Kasus 2: Hanya menyebut Minat Bakat
        $resp2 = $this->actingAs($user)->postJson(
            route('trial-classes.parse-voice-academic', $trialClass->id),
            ['transcript' => 'minat les renang dan taekwondo']
        );
        $d2 = $resp2->json('data');
        $this->assertStringContainsString('les renang', $d2['minat_bakat']);
        $this->assertEmpty($d2['catatan_akademis'], 'Catatan akademis harus kosong jika user hanya menyebut minat');
        $this->assertEmpty($d2['catatan_sosial'], 'Catatan sosial harus kosong jika user hanya menyebut minat');

        // Kasus 3: Menyebut ketiga catatan secara berurutan
        $resp3 = $this->actingAs($user)->postJson(
            route('trial-classes.parse-voice-academic', $trialClass->id),
            ['transcript' => 'catatan akademis anak fokus mandiri, minat gambar dan musik, catatan sosial ceria aktif']
        );
        $d3 = $resp3->json('data');
        $this->assertEquals('anak fokus mandiri', $d3['catatan_akademis']);
        $this->assertEquals('gambar dan musik', $d3['minat_bakat']);
        $this->assertEquals('ceria aktif', $d3['catatan_sosial']);
    }
}


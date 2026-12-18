<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            SettingSeeder::class,
            AcademicStructureSeeder::class,
            CurriculumAndSubjectSeeder::class,
            RoomSeeder::class,
            EmployeeSeeder::class,
            EmployeeAttendanceSeeder::class,
            StudentSeeder::class,
            StudentAttendanceSeeder::class,
            GradebookSeeder::class,
            ReportCardSeeder::class,
            CounselingRecordSeeder::class,
            LearningMaterialSeeder::class,
            AssignmentSeeder::class,
            SelfPacedCourseSeeder::class,
            IepSeeder::class,
            StudentPortfolioSeeder::class,
            MentoringSessionSeeder::class,
            FeeTariffSeeder::class,
            StudentInvoicePaymentSeeder::class,
            ParentStudentSeeder::class,
            AuditLogBackupSeeder::class,
            CashAndExpenseSeeder::class,
            OfficialLetterSeeder::class,
            AdmissionSeeder::class,
            ComprehensiveSampleDataSeeder::class,
            RichVariedDummySeeder::class,
        ]);

        $user = User::firstOrCreate(
            ['email' => 'admin@sekolah.sch.id'],
            [
                'name' => 'Super Administrator',
                'password' => bcrypt('password'),
            ]
        );

        $user->assignRole('Superadmin');
    }
}

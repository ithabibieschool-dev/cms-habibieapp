<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Tabel Kriteria / Poin Evaluasi Siswa yang Dikelola Admin
        Schema::create('evaluation_criteria', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150);
            $table->string('code', 50)->nullable();
            $table->decimal('weight', 5, 2)->default(25.00);
            $table->text('description')->nullable();
            $table->text('default_narrative_template')->nullable();
            $table->integer('order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index('is_active');
            $table->index('order');
        });

        // 2. Tabel Skor & Narasi Per Poin Evaluasi Siswa
        Schema::create('student_evaluation_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_progress_evaluation_id')
                ->constrained('student_progress_evaluations', 'id', 'fk_eval_scores_progress_id')
                ->cascadeOnDelete();
            $table->foreignId('evaluation_criterion_id')
                ->constrained('evaluation_criteria', 'id', 'fk_eval_scores_crit_id')
                ->cascadeOnDelete();
            $table->unsignedTinyInteger('score')->default(85);
            $table->text('narrative')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(
                ['student_progress_evaluation_id', 'evaluation_criterion_id'],
                'eval_crit_score_unique'
            );
        });

        // 3. Masukkan Poin Evaluasi Bawaan (Default Criteria)
        DB::table('evaluation_criteria')->insert([
            [
                'name' => 'Kedisiplinan & Ketepatan Waktu',
                'code' => 'DISIPLIN',
                'weight' => 20.00,
                'description' => 'Ketepatan waktu kehadiran, kepatuhan tata tertib kelas, dan adab sopan santun.',
                'default_narrative_template' => 'Ananda {name} menunjukkan kedisiplinan dan kepatuhan tata tertib kelas yang sangat baik.',
                'order' => 1,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Keaktifan & Partisipasi Belajar',
                'code' => 'AKTIF',
                'weight' => 30.00,
                'description' => 'Keberanian bertanya, menjawab, dan keterlibatan proaktif dalam aktivitas KBM.',
                'default_narrative_template' => 'Ananda {name} berpartisipasi sangat aktif dan antusias dalam diskusi sesi KBM.',
                'order' => 2,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Pemahaman Konsep & Materi',
                'code' => 'PAHAM',
                'weight' => 35.00,
                'description' => 'Penguasaan kompetensi materi yang diajarkan dan ketuntasan tugas mandiri.',
                'default_narrative_template' => 'Ananda {name} memahami konsep materi yang disampaikan dan menuntaskan latihan dengan baik.',
                'order' => 3,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Kolaborasi & Kerja Sama Tim',
                'code' => 'KOLABORASI',
                'weight' => 15.00,
                'description' => 'Kemampuan berdiskusi, saling menghargai pendapat, dan bekerja sama dalam kelompok.',
                'default_narrative_template' => 'Ananda {name} mampu berkolaborasi positif dan bekerja sama dengan baik bersama rekan kelompok.',
                'order' => 4,
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('student_evaluation_scores');
        Schema::dropIfExists('evaluation_criteria');
    }
};

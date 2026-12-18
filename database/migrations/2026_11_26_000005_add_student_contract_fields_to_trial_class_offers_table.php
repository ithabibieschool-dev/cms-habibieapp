<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->foreignId('target_school_class_id')
                ->nullable()
                ->after('converted_student_id')
                ->constrained('school_classes')
                ->nullOnDelete();
            $table->string('pending_payment_method', 30)
                ->nullable()
                ->after('initial_payment_notes');
            $table->string('student_contract_status', 30)
                ->nullable()
                ->after('contract_signed_at');
            $table->string('student_contract_file_path')
                ->nullable()
                ->after('student_contract_status');
            $table->timestamp('student_contract_signed_at')
                ->nullable()
                ->after('student_contract_file_path');
        });
    }

    public function down(): void
    {
        Schema::table('trial_class_offers', function (Blueprint $table) {
            $table->dropForeign(['target_school_class_id']);
            $table->dropColumn([
                'target_school_class_id',
                'pending_payment_method',
                'student_contract_status',
                'student_contract_file_path',
                'student_contract_signed_at',
            ]);
        });
    }
};

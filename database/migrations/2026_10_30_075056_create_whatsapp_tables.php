<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('whatsapp_broadcasts', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('target_audience')->default('all_parents'); // all_parents, class_parents, all_students, all_teachers, custom
            $table->foreignId('target_class_id')->nullable()->constrained('school_classes')->nullOnDelete();
            $table->text('message_template');
            $table->unsignedInteger('total_recipients')->default(0);
            $table->unsignedInteger('total_sent')->default(0);
            $table->unsignedInteger('total_failed')->default(0);
            $table->enum('status', ['draft', 'processing', 'completed'])->default('draft');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();
        });

        Schema::create('whatsapp_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('whatsapp_broadcast_id')->nullable()->constrained('whatsapp_broadcasts')->nullOnDelete();
            $table->string('phone_number');
            $table->string('recipient_name')->nullable();
            $table->string('recipient_type')->default('parent'); // parent, student, employee, public
            $table->string('message_type')->default('custom'); // attendance_alert, tuition_reminder, broadcast, system_notice, custom
            $table->text('message_body');
            $table->enum('status', ['queued', 'sent', 'failed'])->default('queued');
            $table->string('provider')->default('mock_simulated');
            $table->text('provider_response')->nullable();
            $table->text('error_message')->nullable();
            $table->unsignedBigInteger('related_id')->nullable();
            $table->string('related_type')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('phone_number');
            $table->index('message_type');
            $table->index(['related_type', 'related_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('whatsapp_logs');
        Schema::dropIfExists('whatsapp_broadcasts');
    }
};

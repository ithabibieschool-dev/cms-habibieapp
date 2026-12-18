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
        Schema::table('school_budgets', function (Blueprint $table) {
            if (!Schema::hasColumn('school_budgets', 'title')) {
                $table->string('title')->nullable()->after('expense_category_id');
            }
            $table->index('academic_year_id');
        });

        Schema::table('school_budgets', function (Blueprint $table) {
            $table->dropUnique('budget_year_category_unique');
        });

        // Set default title for existing budget records based on expense category name
        if (DB::getDriverName() === 'mysql') {
            DB::statement("
                UPDATE school_budgets sb
                JOIN expense_categories ec ON sb.expense_category_id = ec.id
                SET sb.title = ec.name
                WHERE sb.title IS NULL OR sb.title = ''
            ");
        } else {
            $categories = DB::table('expense_categories')->pluck('name', 'id');
            foreach ($categories as $catId => $catName) {
                DB::table('school_budgets')
                    ->where('expense_category_id', $catId)
                    ->where(function ($query) {
                        $query->whereNull('title')->orWhere('title', '');
                    })
                    ->update(['title' => $catName]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('school_budgets', function (Blueprint $table) {
            $table->unique(['academic_year_id', 'expense_category_id'], 'budget_year_category_unique');
            $table->dropIndex(['academic_year_id']);
            $table->dropColumn('title');
        });
    }
};

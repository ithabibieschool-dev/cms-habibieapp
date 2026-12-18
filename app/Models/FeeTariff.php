<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeeTariff extends Model
{
    use HasFactory;

    protected $table = 'fee_tariffs';

    protected $fillable = [
        'academic_year_id',
        'grade_level_id',
        'name',
        'code',
        'fee_type',
        'learning_type',
        'billing_cycle',
        'billing_day',
        'due_day',
        'auto_generate',
        'amount',
        'cash_account_id',
        'income_category_id',
        'description',
        'is_active',
        'fund_pocket',
        'entity_scope',
    ];

    protected $casts = [
        'amount' => 'float',
        'is_active' => 'boolean',
        'billing_day' => 'integer',
        'due_day' => 'integer',
        'auto_generate' => 'boolean',
    ];

    /**
     * Tahun ajaran berlakunya pos tarif ini.
     */
    public function academicYear(): BelongsTo
    {
        return $this->belongsTo(AcademicYear::class);
    }

    /**
     * Jenjang kelas spesifik (opsional).
     */
    public function gradeLevel(): BelongsTo
    {
        return $this->belongsTo(GradeLevel::class);
    }

    /**
     * Akun Kas / Bank penerima pembayaran tagihan pos tarif ini.
     */
    public function cashAccount(): BelongsTo
    {
        return $this->belongsTo(CashAccount::class);
    }

    /**
     * Pos kategori penerimaan kas terkait.
     */
    public function incomeCategory(): BelongsTo
    {
        return $this->belongsTo(IncomeCategory::class);
    }

    /**
     * Daftar nominal tarif khusus per siswa.
     */
    public function studentTariffs(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(StudentFeeTariff::class);
    }

    /**
     * Daftar tagihan yang mengacu ke pos tarif ini.
     */
    public function invoices(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(StudentInvoice::class);
    }
}

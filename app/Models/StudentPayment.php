<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentPayment extends Model
{
    use HasFactory;

    protected $table = 'student_payments';

    protected $fillable = [
        'student_invoice_id',
        'student_id',
        'recorded_by',
        'payment_number',
        'payment_date',
        'amount',
        'payment_method',
        'reference_number',
        'receipt_file',
        'notes',
    ];

    protected $casts = [
        'payment_date' => 'date:Y-m-d',
        'amount' => 'float',
    ];

    /**
     * Tagihan terkait pembayaran ini.
     */
    public function studentInvoice(): BelongsTo
    {
        return $this->belongsTo(StudentInvoice::class);
    }

    /**
     * Siswa pembayar.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Staf/pengguna yang mencatat transaksi penerimaan kas.
     */
    public function recordedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    /**
     * Rekening kas penampung pembayaran (melalui StudentInvoice).
     */
    public function cashAccount(): \Illuminate\Database\Eloquent\Relations\HasOneThrough
    {
        return $this->hasOneThrough(
            CashAccount::class,
            StudentInvoice::class,
            'id',
            'id',
            'student_invoice_id',
            'cash_account_id'
        );
    }
}

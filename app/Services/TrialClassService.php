<?php

namespace App\Services;

use App\Models\AcademicYear;
use App\Models\TrialClass;
use Illuminate\Support\Facades\DB;

class TrialClassService
{
    /**
     * Membuat pendaftaran calon siswa trial baru (dari form publik atau input staf).
     */
    public function createLead(array $data, ?int $userId = null): TrialClass
    {
        return DB::transaction(function () use ($data, $userId) {
            $year = date('Y');
            $month = date('m');
            $rand = strtoupper(substr(uniqid(), -4));
            $registrationNumber = "TRL/{$year}{$month}/{$rand}";

            $activeYear = AcademicYear::where('is_active', true)->first();

            return TrialClass::create([
                'registration_number' => $registrationNumber,
                'academic_year_id' => !empty($data['academic_year_id']) ? $data['academic_year_id'] : $activeYear?->id,
                'student_name' => $data['student_name'],
                'gender' => $data['gender'] ?? 'L',
                'birth_date' => !empty($data['birth_date']) ? $data['birth_date'] : null,
                'target_grade_level_id' => !empty($data['target_grade_level_id']) ? $data['target_grade_level_id'] : null,
                'learning_type' => !empty($data['learning_type']) ? $data['learning_type'] : 'reguler',
                'parent_name' => $data['parent_name'],
                'parent_phone' => $data['parent_phone'],
                'parent_email' => !empty($data['parent_email']) ? $data['parent_email'] : null,
                'child_interests_notes' => !empty($data['child_interests_notes']) ? $data['child_interests_notes'] : (!empty($data['child_interests']) ? $data['child_interests'] : null),
                'status' => 'pendaftaran',
                'created_by' => $userId,
            ]);
        });
    }

    /**
     * Menetapkan jadwal trial class dan menugaskan guru pendamping.
     */
    public function assignTeacherAndSchedule(TrialClass $trialClass, array $data): TrialClass
    {
        $trialClass->update([
            'assigned_teacher_id' => !empty($data['assigned_teacher_id']) ? $data['assigned_teacher_id'] : $trialClass->assigned_teacher_id,
            'assigned_teacher_2_id' => !empty($data['assigned_teacher_2_id']) ? $data['assigned_teacher_2_id'] : null,
            'scheduled_date' => !empty($data['scheduled_date']) ? $data['scheduled_date'] : $trialClass->scheduled_date,
            'scheduled_time_start' => !empty($data['scheduled_time_start']) ? $data['scheduled_time_start'] : $trialClass->scheduled_time_start,
            'scheduled_time_end' => !empty($data['scheduled_time_end']) ? $data['scheduled_time_end'] : $trialClass->scheduled_time_end,
            'session_type' => !empty($data['session_type']) ? $data['session_type'] : 'tatap_muka',
            'room_id' => !empty($data['room_id']) ? $data['room_id'] : null,
            'location_notes' => !empty($data['location_notes']) ? $data['location_notes'] : null,
            'status' => 'terjadwal',
        ]);

        return $trialClass->fresh(['assignedTeacher', 'assignedTeacher2', 'room', 'targetGradeLevel']);
    }

    /**
     * Mencatat hasil observasi / evaluasi guru setelah trial selesai.
     */
    public function recordTeacherFeedback(TrialClass $trialClass, array $data): TrialClass
    {
        $status = $data['status'] ?? 'selesai';

        $trialClass->update([
            'teacher_feedback_notes' => $data['teacher_feedback_notes'] ?? $trialClass->teacher_feedback_notes,
            'status' => in_array($status, ['selesai', 'tidak_hadir', 'dibatalkan']) ? $status : 'selesai',
        ]);

        return $trialClass->fresh();
    }

    /**
     * Mengambil seluruh data trial class yang dikelompokkan ke dalam 5 pipeline funnel.
     */
    public function getPipelines(array $filters = []): array
    {
        $query = TrialClass::with([
            'targetGradeLevel',
            'assignedTeacher',
            'assignedTeacher2',
            'room',
            'latestOffer.convertedStudent',
            'latestOffer.targetSchoolClass',
            'diagnostics.subject',
            'diagnostics.topic',
            'diagnostics.currentTopicLevel',
            'diagnostics.recommendedTopicLevel',
            'teacherRecommendations.teacher.subjects',
        ])->latest('id');

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('student_name', 'like', "%{$search}%")
                    ->orWhere('parent_name', 'like', "%{$search}%")
                    ->orWhere('registration_number', 'like', "%{$search}%")
                    ->orWhere('parent_phone', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['teacher_id'])) {
            $query->where('assigned_teacher_id', $filters['teacher_id']);
        }

        if (!empty($filters['learning_type'])) {
            $query->where('learning_type', $filters['learning_type']);
        }

        $allTrials = $query->get();

        // Mengelompokkan ke 6 tahapan Pipeline Funnel + Daftar Orang Tua Minat (inquiry)
        $inquiries = [];
        $newRegistrations = [];
        $scheduled = [];
        $feedbackCompleted = [];
        $negotiation = [];
        $paymentVerification = [];
        $dealClosed = [];

        foreach ($allTrials as $trial) {
            if ($trial->status === 'inquiry') {
                $inquiries[] = $trial;
                continue;
            }

            $latestOffer = $trial->latestOffer;

            if ($latestOffer && $latestOffer->negotiation_status === 'deal_disetujui' && $latestOffer->converted_student_id) {
                // Sudah upload Kontrak Siswa & resmi masuk Buku Induk Siswa (tidak tampil di antrean Step 6)
            } elseif ($latestOffer && $latestOffer->negotiation_status === 'deal_disetujui' && $latestOffer->student_contract_status === 'menunggu_ttd' && !$latestOffer->converted_student_id) {
                // Step 6: Sudah klik Terima Siswa di Step 5, menunggu tanda tangan & upload Kontrak Siswa
                $dealClosed[] = $trial;
            } elseif ($latestOffer && in_array($latestOffer->negotiation_status, ['verifikasi_pembayaran', 'menunggu_pembayaran', 'menunggu_verifikasi_pembayaran'])) {
                $paymentVerification[] = $trial;
            } elseif ($latestOffer && $latestOffer->negotiation_status === 'deal_disetujui' && !$latestOffer->converted_student_id) {
                $paymentVerification[] = $trial;
            } elseif ($latestOffer && in_array($latestOffer->negotiation_status, ['draft', 'dikirim', 'dalam_negosiasi'])) {
                $negotiation[] = $trial;
            } elseif ($trial->status === 'selesai') {
                $feedbackCompleted[] = $trial;
            } elseif ($trial->status === 'terjadwal') {
                $scheduled[] = $trial;
            } elseif (in_array($trial->status, ['tidak_hadir', 'dibatalkan'])) {
                // Calon tidak lanjut / gugur / tidak hadir, tidak dimasukkan ke pipeline aktif
            } else {
                $newRegistrations[] = $trial;
            }
        }

        return [
            'inquiries' => $inquiries,
            'pending' => $newRegistrations,
            'scheduled' => $scheduled,
            'completed' => $feedbackCompleted,
            'negotiation' => $negotiation,
            'payment_verification' => $paymentVerification,
            'converted' => $dealClosed,
            'pendaftaran_baru' => $newRegistrations,
            'trial_terjadwal' => $scheduled,
            'observasi_selesai' => $feedbackCompleted,
            'penawaran_negosiasi' => $negotiation,
            'verifikasi_pembayaran' => $paymentVerification,
            'deal_terdaftar' => $dealClosed,
            'total_count' => $allTrials->count(),
            'all_items' => $allTrials,
        ];
    }
}

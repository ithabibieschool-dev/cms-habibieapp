<?php

namespace App\Services;

use App\Models\TopicLevel;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TopicLevelService
{
    /**
     * Create a new topic level.
     */
    public function createLevel(array $data): TopicLevel
    {
        return DB::transaction(function () use ($data) {
            if (! isset($data['rank_order'])) {
                $maxRank = TopicLevel::where('subject_topic_id', $data['subject_topic_id'])->max('rank_order') ?? 0;
                $data['rank_order'] = $maxRank + 1;
            }

            return TopicLevel::create($data);
        });
    }

    /**
     * Update an existing topic level.
     */
    public function updateLevel(TopicLevel $level, array $data): TopicLevel
    {
        return DB::transaction(function () use ($level, $data) {
            $level->update($data);
            return $level->fresh();
        });
    }

    /**
     * Delete a topic level.
     */
    public function deleteLevel(TopicLevel $level): bool
    {
        return DB::transaction(function () use ($level) {
            return $level->delete();
        });
    }

    /**
     * Seed default levels (Mudah & Sedang) for a topic.
     */
    public function seedDefaultLevels(int $topicId): Collection
    {
        $defaults = [
            [
                'code' => 'EASY',
                'name' => 'Level Mudah',
                'rank_order' => 1,
                'teaching_scope' => 'Pemahaman konsep dasar, pengenalan istilah, dan latihan terbimbing tingkat awal.',
                'mastery_indicators' => 'Mampu menyelesaikan soal/tugas konsep dasar tanpa kesulitan.',
            ],
            [
                'code' => 'MEDIUM',
                'name' => 'Level Sedang',
                'rank_order' => 2,
                'teaching_scope' => 'Penerapan konsep pada permasalahan standar, kalkulasi mandiri, dan studi kasus.',
                'mastery_indicators' => 'Mampu menganalisis dan menerapkan solusi pada permasalahan standar dengan benar.',
            ],
        ];

        return DB::transaction(function () use ($topicId, $defaults) {
            foreach ($defaults as $preset) {
                TopicLevel::firstOrCreate(
                    [
                        'subject_topic_id' => $topicId,
                        'code' => $preset['code'],
                    ],
                    [
                        'name' => $preset['name'],
                        'rank_order' => $preset['rank_order'],
                        'teaching_scope' => $preset['teaching_scope'],
                        'mastery_indicators' => $preset['mastery_indicators'],
                        'is_active' => true,
                    ]
                );
            }

            return TopicLevel::where('subject_topic_id', $topicId)->orderBy('rank_order')->get();
        });
    }
}


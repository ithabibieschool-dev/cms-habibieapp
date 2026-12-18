<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTopicLevelRequest;
use App\Http\Requests\UpdateTopicLevelRequest;
use App\Models\SubjectTopic;
use App\Models\TopicLevel;
use App\Services\TopicLevelService;
use Illuminate\Http\RedirectResponse;

class TopicLevelController extends Controller
{
    public function __construct(
        protected TopicLevelService $levelService
    ) {}

    /**
     * Store a new level under a topic.
     */
    public function store(StoreTopicLevelRequest $request, SubjectTopic $topic): RedirectResponse
    {
        $validated = $request->validated();
        $validated['subject_topic_id'] = $topic->id;

        $this->levelService->createLevel($validated);

        return redirect()->back()->with('success', 'Level pembagian materi berhasil ditambahkan.');
    }

    /**
     * Update an existing topic level.
     */
    public function update(UpdateTopicLevelRequest $request, TopicLevel $level): RedirectResponse
    {
        $this->levelService->updateLevel($level, $request->validated());

        return redirect()->back()->with('success', 'Level pembagian materi berhasil diperbarui.');
    }

    /**
     * Delete a topic level.
     */
    public function destroy(TopicLevel $level): RedirectResponse
    {
        $this->levelService->deleteLevel($level);

        return redirect()->back()->with('success', 'Level pembagian materi berhasil dihapus.');
    }
}


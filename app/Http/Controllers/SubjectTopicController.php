<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubjectTopicRequest;
use App\Http\Requests\UpdateSubjectTopicRequest;
use App\Models\SubjectTopic;
use App\Services\SubjectTopicService;
use App\Services\TopicLevelService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SubjectTopicController extends Controller
{
    public function __construct(
        protected SubjectTopicService $topicService
    ) {}

    /**
     * Store a new subject topic.
     */
    public function store(StoreSubjectTopicRequest $request): RedirectResponse
    {
        $this->topicService->createTopic($request->validated());

        return redirect()->back()->with('success', 'Pembagian materi berhasil ditambahkan.');
    }

    /**
     * Update an existing subject topic.
     */
    public function update(UpdateSubjectTopicRequest $request, SubjectTopic $topic): RedirectResponse
    {
        $this->topicService->updateTopic($topic, $request->validated());

        return redirect()->back()->with('success', 'Pembagian materi berhasil diperbarui.');
    }

    /**
     * Delete a subject topic.
     */
    public function destroy(SubjectTopic $topic): RedirectResponse
    {
        $this->topicService->deleteTopic($topic);

        return redirect()->back()->with('success', 'Pembagian materi berhasil dihapus.');
    }

    /**
     * Seed default levels for a topic.
     */
    public function seedLevels(SubjectTopic $topic, TopicLevelService $levelService): RedirectResponse
    {
        $levelService->seedDefaultLevels($topic->id);

        return redirect()->back()->with('success', 'Level mudah dan sedang berhasil dibuat untuk materi ini.');
    }
}


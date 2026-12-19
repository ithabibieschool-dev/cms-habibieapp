<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubjectTopicModuleRequest;
use App\Http\Requests\UpdateSubjectTopicModuleRequest;
use App\Models\SubjectTopic;
use App\Models\SubjectTopicModule;
use Illuminate\Http\RedirectResponse;

class SubjectTopicModuleController extends Controller
{
    /**
     * Store a new module under a subject topic.
     */
    public function store(StoreSubjectTopicModuleRequest $request, SubjectTopic $topic): RedirectResponse
    {
        $this->authorize('create', SubjectTopicModule::class);

        $validated = $request->validated();
        $maxOrder = (int) ($topic->modules()->max('order') ?? 0);

        SubjectTopicModule::create([
            'subject_topic_id' => $topic->id,
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'description' => $validated['description'] ?? null,
            'order' => $validated['order'] ?? ($maxOrder + 1),
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : true,
        ]);

        return redirect()->back()->with('success', 'Modul materi berhasil ditambahkan.');
    }

    /**
     * Update an existing subject topic module.
     */
    public function update(UpdateSubjectTopicModuleRequest $request, SubjectTopicModule $module): RedirectResponse
    {
        $this->authorize('update', $module);

        $validated = $request->validated();

        $module->update([
            'name' => $validated['name'],
            'code' => $validated['code'] ?? null,
            'description' => $validated['description'] ?? null,
            'order' => $validated['order'] ?? $module->order,
            'is_active' => array_key_exists('is_active', $validated) ? (bool) $validated['is_active'] : $module->is_active,
        ]);

        return redirect()->back()->with('success', 'Modul materi berhasil diperbarui.');
    }

    /**
     * Delete a subject topic module.
     */
    public function destroy(SubjectTopicModule $module): RedirectResponse
    {
        $this->authorize('delete', $module);

        $module->delete();

        return redirect()->back()->with('success', 'Modul materi berhasil dihapus.');
    }
}

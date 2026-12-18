<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveEvaluationCriterionRequest;
use App\Models\AuditLog;
use App\Models\EvaluationCriterion;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EvaluationCriterionController extends Controller
{
    /**
     * Simpan kriteria evaluasi baru oleh Admin.
     */
    public function store(SaveEvaluationCriterionRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $criterion = EvaluationCriterion::create([
            'name' => $validated['name'],
            'code' => $validated['code'] ? strtoupper($validated['code']) : null,
            'weight' => (float) $validated['weight'],
            'description' => $validated['description'] ?? null,
            'default_narrative_template' => $validated['default_narrative_template'] ?? null,
            'order' => (int) ($validated['order'] ?? 0),
            'is_active' => $request->boolean('is_active', true),
        ]);

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'module' => 'teaching_journals',
            'action' => 'create_evaluation_criterion',
            'description' => "Menambahkan poin kriteria evaluasi siswa: {$criterion->name} (Bobot: {$criterion->weight}%)",
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return redirect()->back()->with('success', "Poin evaluasi '{$criterion->name}' berhasil ditambahkan.");
    }

    /**
     * Perbarui konfigurasi kriteria evaluasi siswa.
     */
    public function update(SaveEvaluationCriterionRequest $request, EvaluationCriterion $criterion): RedirectResponse
    {
        $validated = $request->validated();

        $criterion->update([
            'name' => $validated['name'],
            'code' => $validated['code'] ? strtoupper($validated['code']) : null,
            'weight' => (float) $validated['weight'],
            'description' => $validated['description'] ?? null,
            'default_narrative_template' => $validated['default_narrative_template'] ?? null,
            'order' => (int) ($validated['order'] ?? 0),
            'is_active' => $request->boolean('is_active', true),
        ]);

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'module' => 'teaching_journals',
            'action' => 'update_evaluation_criterion',
            'description' => "Memperbarui poin kriteria evaluasi siswa: {$criterion->name} (Bobot: {$criterion->weight}%)",
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return redirect()->back()->with('success', "Poin evaluasi '{$criterion->name}' berhasil diperbarui.");
    }

    /**
     * Hapus kriteria evaluasi.
     */
    public function destroy(Request $request, EvaluationCriterion $criterion): RedirectResponse
    {
        $name = $criterion->name;
        $criterion->delete();

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'module' => 'teaching_journals',
            'action' => 'delete_evaluation_criterion',
            'description' => "Menghapus poin kriteria evaluasi siswa: {$name}",
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return redirect()->back()->with('success', "Poin evaluasi '{$name}' berhasil dihapus.");
    }
}


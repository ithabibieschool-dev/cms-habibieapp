<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSubjectTypeRequest;
use App\Http\Requests\UpdateSubjectTypeRequest;
use App\Models\Subject;
use App\Models\SubjectType;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SubjectTypeController extends Controller
{
    public function store(StoreSubjectTypeRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $rawCode = trim((string) ($validated['code'] ?? ''));
        $code = $rawCode !== ''
            ? Str::slug($rawCode, '_')
            : Str::slug($validated['name'], '_');

        if ($code === '') {
            $code = 'tipe_' . time();
        }

        $baseCode = $code;
        $suffix = 2;
        while (SubjectType::where('code', $code)->exists()) {
            $code = $baseCode . '_' . $suffix++;
        }

        SubjectType::create([
            'code' => $code,
            'name' => trim($validated['name']),
            'description' => $validated['description'] ?? null,
            'order' => $validated['order'] ?? ((int) SubjectType::max('order') + 1),
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return redirect()->back()->with('success', 'Tipe mata pelajaran berhasil ditambahkan.');
    }

    public function update(UpdateSubjectTypeRequest $request, SubjectType $subjectType): RedirectResponse
    {
        $validated = $request->validated();

        $oldCode = $subjectType->code;
        $rawCode = trim((string) ($validated['code'] ?? ''));
        $newCode = $rawCode !== '' ? Str::slug($rawCode, '_') : $oldCode;

        DB::transaction(function () use ($subjectType, $validated, $oldCode, $newCode) {
            $subjectType->update([
                'code' => $newCode,
                'name' => trim($validated['name']),
                'description' => $validated['description'] ?? null,
                'order' => $validated['order'] ?? $subjectType->order,
                'is_active' => $validated['is_active'] ?? $subjectType->is_active,
            ]);

            if ($newCode !== $oldCode) {
                Subject::where('type', $oldCode)->update(['type' => $newCode]);
            }
        });

        return redirect()->back()->with('success', 'Tipe mata pelajaran berhasil diperbarui.');
    }

    public function destroy(SubjectType $subjectType): RedirectResponse
    {
        $inUseCount = Subject::where('type', $subjectType->code)->count();
        if ($inUseCount > 0) {
            return redirect()->back()->with(
                'error',
                "Tipe mapel \"{$subjectType->name}\" tidak dapat dihapus karena masih digunakan oleh {$inUseCount} mata pelajaran."
            );
        }

        $subjectType->delete();

        return redirect()->back()->with('success', 'Tipe mata pelajaran berhasil dihapus.');
    }
}

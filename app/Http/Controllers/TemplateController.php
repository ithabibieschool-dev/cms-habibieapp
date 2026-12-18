<?php

namespace App\Http\Controllers;

use App\Http\Requests\UploadTemplateRequest;
use App\Models\AuditLog;
use App\Services\TemplateService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use RuntimeException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class TemplateController extends Controller
{
    public function __construct(
        protected TemplateService $templateService
    ) {}

    /**
     * Upload and install a new add-on template package (.zip).
     */
    public function upload(UploadTemplateRequest $request): RedirectResponse
    {
        $request->validated();

        try {
            $installed = $this->templateService->installFromZip($request->file('template_zip'));

            AuditLog::create([
                'user_id' => $request->user()?->id,
                'action' => 'create',
                'module' => 'settings',
                'description' => "Mengunggah paket template tambahan: {$installed['name']} ({$installed['slug']})",
                'ip_address' => $request->ip(),
            ]);

            return redirect()->back()->with('success', "Paket template '{$installed['name']}' berhasil diunggah dan siap diaktifkan.");
        } catch (RuntimeException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Install or restore the FM27 Tactical Widescreen ERP add-on template.
     */
    public function installFm27(Request $request): RedirectResponse
    {
        $installed = $this->templateService->installFm27Addon();

        AuditLog::create([
            'user_id' => $request->user()?->id,
            'action' => 'create',
            'module' => 'settings',
            'description' => 'Menginstal paket Template Tambahan FM27 Tactical Widescreen ERP',
            'ip_address' => $request->ip(),
        ]);

        return redirect()->back()->with('success', "Template tambahan '{$installed['name']}' berhasil ditambahkan ke galeri template.");
    }

    /**
     * Activate an installed template (built-in 'modern' or an add-on template).
     */
    public function activate(Request $request, string $slug): RedirectResponse
    {
        try {
            $activated = $this->templateService->activateTemplate($slug);

            AuditLog::create([
                'user_id' => $request->user()?->id,
                'action' => 'update',
                'module' => 'settings',
                'description' => "Mengaktifkan template desain: {$activated['name']} ({$activated['slug']})",
                'ip_address' => $request->ip(),
            ]);

            return redirect()->back()->with('success', "Template '{$activated['name']}' berhasil diaktifkan.");
        } catch (RuntimeException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Delete an installed add-on template.
     */
    public function destroy(Request $request, string $slug): RedirectResponse
    {
        try {
            $this->templateService->deleteTemplate($slug);

            AuditLog::create([
                'user_id' => $request->user()?->id,
                'action' => 'delete',
                'module' => 'settings',
                'description' => "Menghapus paket template tambahan: {$slug}",
                'ip_address' => $request->ip(),
            ]);

            return redirect()->back()->with('success', "Paket template tambahan '{$slug}' berhasil dihapus.");
        } catch (RuntimeException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }

    /**
     * Download an add-on template or starter kit as a .zip file.
     */
    public function download(string $slug): BinaryFileResponse|RedirectResponse
    {
        try {
            $zipPath = $this->templateService->createTemplateZipStream($slug);
            $downloadName = $slug === 'starter-kit'
                ? 'habibie-cms-template-starter-kit.zip'
                : "template-{$slug}.zip";

            return response()->download($zipPath, $downloadName)->deleteFileAfterSend(true);
        } catch (RuntimeException $e) {
            return redirect()->back()->with('error', $e->getMessage());
        }
    }
}

<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterUserRequest;
use App\Models\User;
use App\Services\SettingService;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function __construct(
        protected ?SettingService $settingService = null
    ) {
        $this->settingService = $this->settingService ?? app(SettingService::class);
    }

    /**
     * Display the registration view.
     */
    public function create(): Response|RedirectResponse
    {
        $isRegistrationEnabled = (bool) $this->settingService->get('registration_enabled', env('FEATURE_PUBLIC_REGISTRATION', true));

        if (!$isRegistrationEnabled) {
            return redirect()->route('login')->with(
                'error',
                'Pendaftaran akun publik saat ini ditutup oleh pihak sekolah. Silakan hubungi bagian administrasi sekolah.'
            );
        }

        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(RegisterUserRequest $request): RedirectResponse
    {
        $isRegistrationEnabled = (bool) $this->settingService->get('registration_enabled', env('FEATURE_PUBLIC_REGISTRATION', true));

        if (!$isRegistrationEnabled) {
            return redirect()->route('login')->with(
                'error',
                'Pendaftaran akun publik saat ini ditutup oleh pihak sekolah. Silakan hubungi bagian administrasi sekolah.'
            );
        }

        $validated = $request->validated();

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        event(new Registered($user));

        Auth::login($user);

        return redirect(route('dashboard', absolute: false));
    }
}

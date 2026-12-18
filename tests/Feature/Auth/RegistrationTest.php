<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/register');

        $response->assertStatus(200);
    }

    public function test_new_users_can_register(): void
    {
        $response = $this->post('/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_registration_screen_redirects_when_registration_disabled(): void
    {
        $settingService = app(\App\Services\SettingService::class);
        $settingService->set('registration_enabled', false, 'features', 'boolean');

        $response = $this->get('/register');

        $response->assertRedirect(route('login'));
        $response->assertSessionHas('error');
    }

    public function test_cannot_register_when_registration_disabled(): void
    {
        $settingService = app(\App\Services\SettingService::class);
        $settingService->set('registration_enabled', false, 'features', 'boolean');

        $response = $this->post('/register', [
            'name' => 'Blocked User',
            'email' => 'blocked@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $this->assertGuest();
        $response->assertRedirect(route('login'));
        $response->assertSessionHas('error');
    }
}

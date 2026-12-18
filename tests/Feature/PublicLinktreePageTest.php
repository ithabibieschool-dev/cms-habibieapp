<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicLinktreePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_public_linktree_page(): void
    {
        $response = $this->get(route('home'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Linktree')
            ->has('school')
            ->has('canLogin')
            ->where('canLogin', true)
        );
    }

    public function test_guest_can_access_public_linktree_page(): void
    {
        $response = $this->get(route('public.links'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Linktree')
            ->has('school')
            ->has('canLogin')
            ->where('canLogin', true)
        );
    }

    public function test_linktree_aliases_work(): void
    {
        $resLinktree = $this->get('/linktree');
        $resLinktree->assertOk();
        $resLinktree->assertInertia(fn ($page) => $page->component('Public/Linktree'));

        $resBio = $this->get('/bio');
        $resBio->assertOk();
        $resBio->assertInertia(fn ($page) => $page->component('Public/Linktree'));
    }

    public function test_authenticated_user_accessing_linktree_receives_auth_props(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get(route('public.links'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Linktree')
            ->where('auth.user.id', $user->id)
            ->where('auth.user.name', $user->name)
        );
    }
}


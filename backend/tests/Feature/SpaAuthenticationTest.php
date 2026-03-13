<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;

class SpaAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test getting the CSRF cookie.
     */
    public function test_csrf_cookie_can_be_retrieved(): void
    {
        $response = $this->get('/sanctum/csrf-cookie');

        $response->assertStatus(204);
        $response->assertCookie('XSRF-TOKEN');
        $response->assertCookie('laravel_session');
    }

    /**
     * Test registration with CSRF protection.
     */
    public function test_user_can_register_with_csrf_protection(): void
    {
        // 1. Get the CSRF cookie first (simulates the frontend call)
        $this->get('/sanctum/csrf-cookie');

        // 2. Register
        $response = $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertStatus(201); // Created
        $this->assertAuthenticated();
    }

    /**
     * Test login with CSRF protection.
     */
    public function test_user_can_login_with_csrf_protection(): void
    {
        $user = User::factory()->create([
            'password' => bcrypt('password'),
        ]);

        // 1. Get the CSRF cookie first
        $this->get('/sanctum/csrf-cookie');

        // 2. Login
        $response = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $response->assertStatus(200);
        $this->assertAuthenticated();
    }
}

<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $name = (string) env('ADMIN_NAME');
        $email = (string) env('ADMIN_EMAIL');
        $password = (string) env('ADMIN_PASSWORD');

        if ($name === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 16) {
            throw new \RuntimeException('Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 16 characters before seeding an administrator.');
        }

        User::updateOrCreate(['email' => $email], [
            'name' => $name,
            'password' => $password,
        ]);
    }
}

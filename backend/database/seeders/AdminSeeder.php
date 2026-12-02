<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::firstOrCreate([
            'name' => 'Lowell Rich D. Bernardino',
            'email' => 'ldbernardinonirchd@gmail.com',
            'password' => Hash::make('richlylaw ay123'),
            ]);

        User::firstOrCreate([
            'name' => 'ICTU Admin',
            'email' => 'ictu@nir.doh.gov.ph',
            'password' => Hash::make('nirchd2026p@$$c0d3'),
        ]);
    }
}

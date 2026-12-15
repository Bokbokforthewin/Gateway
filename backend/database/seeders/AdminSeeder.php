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
        User::updateOrCreate(
            ['email' => 'ldbernardinonirchd@gmail.com'],
            [
                'name' => 'Lowell Rich D. Bernardino',
                'password' => Hash::make('richlylaw ay123'),
            ]
        );
        
        User::updateOrCreate(
            ['email' => 'ictu@nir.doh.gov.ph'],
            [
                'name' => 'ICTU Admin',
                'password' => Hash::make('nirchd2026p@$$c0d3'),
            ]
        );
    }
}
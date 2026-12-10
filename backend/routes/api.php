<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\SystemController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\IconController;

Route::get('/ping', function (Request $request) {
    return response()->json([
        'connected' => true,
        'message'   => 'Laravel backend reached successfully',
        'app'       => config('app.name'),
        'timestamp' => now()->toIso8601String(),
        'origin'    => $request->header('Origin'),
    ]);
});

Route::get('/systems', [SystemController::class, 'index']);

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Systems CRUD
    Route::get('/admin/systems', [SystemController::class, 'adminIndex']);
    Route::get('/admin/system-options', [SystemController::class, 'formOptions']);
    Route::post('/admin/systems', [SystemController::class, 'store']);
    Route::put('/admin/systems/{system}', [SystemController::class, 'update']);
    Route::delete('/admin/systems/{system}', [SystemController::class, 'destroy']);

    // Categories CRUD
    Route::get('/admin/categories', [CategoryController::class, 'index']);
    Route::post('/admin/categories', [CategoryController::class, 'store']);
    Route::put('/admin/categories/{category}', [CategoryController::class, 'update']);
    Route::delete('/admin/categories/{category}', [CategoryController::class, 'destroy']);

    // Icons CRUD
    Route::get('/admin/icons', [IconController::class, 'index']);
    Route::post('/admin/icons', [IconController::class, 'store']);
    Route::put('/admin/icons/{icon}', [IconController::class, 'update']);
    Route::delete('/admin/icons/{icon}', [IconController::class, 'destroy']);
});
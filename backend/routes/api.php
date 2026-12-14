<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\IconController;
use App\Http\Controllers\SystemController;
use Illuminate\Support\Facades\Route;

// Route::get('/ping', function (Request $request) {
//     return response()->json([
//         'connected' => true,
//         'message'   => 'Laravel backend reached successfully',
//         'app'       => config('app.name'),
//         'timestamp' => now()->toIso8601String(),
//         'origin'    => $request->header('Origin'),
//     ]);
// });

Route::middleware('throttle:api')->group(function () {
    Route::get('/systems', [SystemController::class, 'index']);

    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::prefix('admin')->group(function () {
            // Systems CRUD
            Route::get('/systems', [SystemController::class, 'adminIndex']);
            Route::get('/system-options', [SystemController::class, 'formOptions']);
            Route::post('/systems', [SystemController::class, 'store']);
            Route::put('/systems/{system}', [SystemController::class, 'update']);
            Route::delete('/systems/{system}', [SystemController::class, 'destroy']);

            // Categories CRUD
            Route::get('/categories', [CategoryController::class, 'index']);
            Route::post('/categories', [CategoryController::class, 'store']);
            Route::put('/categories/{category}', [CategoryController::class, 'update']);
            Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

            // Icons CRUD
            Route::get('/icons', [IconController::class, 'index']);
            Route::post('/icons', [IconController::class, 'store']);
            Route::put('/icons/{icon}', [IconController::class, 'update']);
            Route::delete('/icons/{icon}', [IconController::class, 'destroy']);

            // Admin Personnel CRUD
            Route::get('/users', [AdminController::class, 'index']);
            Route::post('/users', [AdminController::class, 'store']);
            Route::put('/users/{user}', [AdminController::class, 'update']);
            Route::delete('/users/{user}', [AdminController::class, 'destroy']);
        });
    });
});

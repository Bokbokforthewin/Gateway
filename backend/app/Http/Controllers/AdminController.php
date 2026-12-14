<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAdminRequest;
use App\Http\Requests\UpdateAdminRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    public function index(): JsonResponse
    {
        $admins = User::orderBy('id')
            ->get(['id', 'name', 'email', 'created_at', 'updated_at']);

        return response()->json([
            'data' => UserResource::collection($admins),
        ]);
    }

    public function store(StoreAdminRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $admin = DB::transaction(fn () => User::create(['name' => $validated['name'], 'email' => $validated['email'], 'password' => Hash::make($validated['password'])]));

        return response()->json([
            'message' => 'Admin account created successfully.',
            'data' => new UserResource($admin),
        ], 201);
    }

    public function update(UpdateAdminRequest $request, User $user): JsonResponse
    {
        $validated = $request->validated();

        $payload = array_intersect_key($validated, array_flip(['name', 'email']));

        if (! empty($validated['password'])) {
            $payload['password'] = Hash::make($validated['password']);
        }

        DB::transaction(fn () => $user->update($payload));

        return response()->json([
            'message' => 'Admin account updated successfully.',
            'data' => new UserResource($user),
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        // Prevent self-deletion or locking out the last remaining admin
        if ($request->user()?->id === $user->id) {
            return response()->json([
                'message' => 'You cannot delete your own active admin account.',
            ], 422);
        }

        $deleted = DB::transaction(function () use ($user): bool {
            if (User::query()->lockForUpdate()->count() <= 1) {
                return false;
            }

            $user->tokens()->delete();
            $user->delete();

            return true;
        });

        if (! $deleted) {
            return response()->json(['message' => 'At least one admin account must remain.'], 422);
        }

        return response()->json([
            'message' => 'Admin account deleted successfully.',
        ]);
    }
}

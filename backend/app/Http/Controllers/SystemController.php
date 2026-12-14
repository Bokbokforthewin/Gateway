<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSystemRequest;
use App\Http\Requests\UpdateSystemRequest;
use App\Http\Resources\SystemResource;
use App\Models\Category;
use App\Models\Icon;
use App\Models\System;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class SystemController extends Controller
{
    public function index(): JsonResponse
    {
        $systems = System::with(['category', 'icon'])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return SystemResource::collection($systems)->response();
    }

    public function adminIndex(): JsonResponse
    {
        $systems = System::with(['category', 'icon'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return SystemResource::collection($systems)->response();
    }

    public function formOptions(): JsonResponse
    {
        return response()->json([
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'icons' => Icon::orderBy('icon_key')->get(['id', 'name', 'icon_key', 'color']),
        ]);
    }

    public function store(StoreSystemRequest $request): JsonResponse
    {
        $system = DB::transaction(fn () => System::create($request->validated() + ['sort_order' => 0, 'is_active' => true]));

        $system->load(['category', 'icon']);

        return response()->json([
            'message' => 'System created successfully.',
            'data' => new SystemResource($system),
        ], 201);
    }

    public function update(UpdateSystemRequest $request, System $system): JsonResponse
    {
        DB::transaction(fn () => $system->update($request->validated()));

        $system->load(['category', 'icon']);

        return response()->json([
            'message' => 'System updated successfully.',
            'data' => new SystemResource($system),
        ]);
    }

    public function destroy(System $system): JsonResponse
    {
        DB::transaction(fn () => $system->delete());

        return response()->json([
            'message' => 'System deleted successfully.',
        ]);
    }
}

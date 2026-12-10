<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Icon;
use App\Models\System;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SystemController extends Controller
{
    public function index(): JsonResponse
    {
        $systems = System::with(['category', 'icon'])
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $systems,
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        $systems = System::with(['category', 'icon'])
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $systems,
        ]);
    }

    public function formOptions(): JsonResponse
    {
        return response()->json([
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'icons' => Icon::orderBy('icon_key')->get(['id', 'name', 'icon_key', 'color']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'acronym' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'icon_id' => ['required', 'integer', 'exists:icons,id'],
            'url' => ['required', 'string', 'max:2048', 'url:http,https'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $system = System::create([
            'name' => $validated['name'],
            'acronym' => $validated['acronym'] ?? null,
            'description' => $validated['description'],
            'category_id' => $validated['category_id'],
            'icon_id' => $validated['icon_id'],
            'url' => $validated['url'],
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $system->load(['category', 'icon']);

        return response()->json([
            'message' => 'System created successfully.',
            'data' => $system,
        ], 201);
    }

    public function update(Request $request, System $system): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'acronym' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:2000'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'icon_id' => ['required', 'integer', 'exists:icons,id'],
            'url' => ['required', 'string', 'max:2048', 'url:http,https'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $system->update([
            'name' => $validated['name'],
            'acronym' => $validated['acronym'] ?? null,
            'description' => $validated['description'],
            'category_id' => $validated['category_id'],
            'icon_id' => $validated['icon_id'],
            'url' => $validated['url'],
            'sort_order' => $validated['sort_order'] ?? $system->sort_order,
            'is_active' => $validated['is_active'] ?? $system->is_active,
        ]);

        $system->load(['category', 'icon']);

        return response()->json([
            'message' => 'System updated successfully.',
            'data' => $system,
        ]);
    }

    public function destroy(System $system): JsonResponse
    {
        $system->delete();

        return response()->json([
            'message' => 'System deleted successfully.',
        ]);
    }
}
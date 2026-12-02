<?php

namespace App\Http\Controllers;

use App\Models\Icon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IconController extends Controller
{
    public function index(): JsonResponse
    {
        $icons = Icon::withCount('systems')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $icons,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'icon_key' => ['required', 'string', 'max:65535'],
            'color' => ['required', 'string', 'max:255'],
        ]);

        $icon = Icon::create([
            'name' => isset($validated['name']) && trim($validated['name']) !== ''
                ? trim($validated['name'])
                : null,
            'icon_key' => trim($validated['icon_key']),
            'color' => trim($validated['color']),
        ]);

        return response()->json([
            'message' => 'Icon created successfully.',
            'data' => $icon,
        ], 201);
    }

    public function update(Request $request, Icon $icon): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:255'],
            'icon_key' => ['required', 'string', 'max:65535'],
            'color' => ['required', 'string', 'max:255'],
        ]);

        $icon->update([
            'name' => isset($validated['name']) && trim($validated['name']) !== ''
                ? trim($validated['name'])
                : null,
            'icon_key' => trim($validated['icon_key']),
            'color' => trim($validated['color']),
        ]);

        return response()->json([
            'message' => 'Icon updated successfully.',
            'data' => $icon,
        ]);
    }

    public function destroy(Icon $icon): JsonResponse
    {
        if ($icon->systems()->exists()) {
            return response()->json([
                'message' => 'Cannot delete icon while systems are assigned to it.',
            ], 422);
        }

        $icon->delete();

        return response()->json([
            'message' => 'Icon deleted successfully.',
        ]);
    }
}
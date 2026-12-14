<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreIconRequest;
use App\Http\Requests\UpdateIconRequest;
use App\Http\Resources\IconResource;
use App\Models\Icon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class IconController extends Controller
{
    public function index(): JsonResponse
    {
        $icons = Icon::withCount('systems')
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => IconResource::collection($icons),
        ]);
    }

    public function store(StoreIconRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $icon = DB::transaction(fn () => Icon::create([
            'name' => isset($validated['name']) && trim($validated['name']) !== ''
                ? trim($validated['name'])
                : null,
            'icon_key' => trim($validated['icon_key']),
            'color' => trim($validated['color']),
        ]));

        return response()->json([
            'message' => 'Icon created successfully.',
            'data' => new IconResource($icon),
        ], 201);
    }

    public function update(UpdateIconRequest $request, Icon $icon): JsonResponse
    {
        $validated = $request->validated();
        DB::transaction(fn () => $icon->update([
            'name' => isset($validated['name']) && trim($validated['name']) !== ''
                ? trim($validated['name'])
                : null,
            'icon_key' => trim($validated['icon_key']),
            'color' => trim($validated['color']),
        ]));

        return response()->json([
            'message' => 'Icon updated successfully.',
            'data' => new IconResource($icon),
        ]);
    }

    public function destroy(Icon $icon): JsonResponse
    {
        if ($icon->systems()->exists()) {
            return response()->json([
                'message' => 'Cannot delete icon while systems are assigned to it.',
            ], 422);
        }

        DB::transaction(fn () => $icon->delete());

        return response()->json([
            'message' => 'Icon deleted successfully.',
        ]);
    }
}

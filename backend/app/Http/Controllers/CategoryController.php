<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::withCount('systems')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => CategoryResource::collection($categories),
        ]);
    }

    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $category = DB::transaction(fn () => Category::create(['name' => trim($request->validated('name'))]));

        return response()->json([
            'message' => 'Category created successfully.',
            'data' => new CategoryResource($category),
        ], 201);
    }

    public function update(UpdateCategoryRequest $request, Category $category): JsonResponse
    {
        DB::transaction(fn () => $category->update(['name' => trim($request->validated('name'))]));

        return response()->json([
            'message' => 'Category updated successfully.',
            'data' => new CategoryResource($category),
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        if ($category->systems()->exists()) {
            return response()->json([
                'message' => 'Cannot delete category while systems are assigned to it.',
            ], 422);
        }

        DB::transaction(fn () => $category->delete());

        return response()->json([
            'message' => 'Category deleted successfully.',
        ]);
    }
}

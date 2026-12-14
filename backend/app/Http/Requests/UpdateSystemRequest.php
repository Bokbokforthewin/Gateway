<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSystemRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return ['name' => ['sometimes', 'required', 'string', 'max:255'], 'acronym' => ['sometimes', 'nullable', 'string', 'max:255'], 'description' => ['sometimes', 'required', 'string', 'max:2000'], 'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'], 'icon_id' => ['sometimes', 'required', 'integer', 'exists:icons,id'], 'url' => ['sometimes', 'required', 'url:http,https', 'max:2048'], 'sort_order' => ['sometimes', 'integer', 'min:0'], 'is_active' => ['sometimes', 'boolean']];
    }
}

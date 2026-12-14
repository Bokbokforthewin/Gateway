<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SystemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return ['id' => $this->id, 'name' => $this->name, 'acronym' => $this->acronym, 'description' => $this->description, 'category_id' => $this->category_id, 'icon_id' => $this->icon_id, 'url' => $this->url, 'sort_order' => $this->sort_order, 'is_active' => $this->is_active, 'category' => CategoryResource::make($this->whenLoaded('category')), 'icon' => IconResource::make($this->whenLoaded('icon'))];
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Icon extends Model
{
    protected $fillable = ['name', 'icon_key', 'color'];

    public function systems(): HasMany
    {
        return $this->hasMany(System::class);
    }
}
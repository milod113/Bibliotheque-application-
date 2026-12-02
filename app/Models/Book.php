<?php

namespace App\Models;

use App\Enums\CopyStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Book extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'category_id', 'title', 'subtitle', 'authors', 'isbn', 'publisher', 'edition',
        'year', 'language', 'pages', 'description', 'cover_path', 'shelf_location',
    ];

    protected $appends = ['cover_url'];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function copies(): HasMany
    {
        return $this->hasMany(Copy::class);
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function getCoverUrlAttribute(): ?string
    {
        return $this->cover_path ? Storage::url($this->cover_path) : null;
    }

    /** Adds available_copies_count and copies_count (excluding lost copies). */
    public function scopeWithAvailability(Builder $query): Builder
    {
        return $query->withCount([
            'copies as available_copies_count' => fn ($q) => $q->where('status', CopyStatus::Available->value),
            'copies as total_copies_count' => fn ($q) => $q->where('status', '!=', CopyStatus::Lost->value),
        ]);
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        if (! $term) {
            return $query;
        }

        return $query->where(function ($q) use ($term) {
            $like = '%'.$term.'%';
            $q->where('title', 'like', $like)
                ->orWhere('subtitle', 'like', $like)
                ->orWhere('authors', 'like', $like)
                ->orWhere('isbn', 'like', $like);
        });
    }
}

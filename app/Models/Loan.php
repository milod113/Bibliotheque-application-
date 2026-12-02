<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Loan extends Model
{
    protected $fillable = [
        'reservation_id', 'user_id', 'copy_id', 'loaned_by', 'loaned_at', 'due_at',
        'renewed_count', 'returned_at', 'returned_to', 'return_condition',
    ];

    protected $appends = ['is_overdue', 'days_left'];

    protected function casts(): array
    {
        return [
            'loaned_at' => 'datetime',
            'due_at' => 'date',
            'returned_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function copy(): BelongsTo
    {
        return $this->belongsTo(Copy::class);
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }

    public function lender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'loaned_by');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->whereNull('returned_at');
    }

    public function scopeOverdue(Builder $query): Builder
    {
        return $query->whereNull('returned_at')->whereDate('due_at', '<', today());
    }

    public function getIsOverdueAttribute(): bool
    {
        return $this->returned_at === null && $this->due_at !== null && $this->due_at->lt(today());
    }

    /** Days until due date (negative when overdue). */
    public function getDaysLeftAttribute(): ?int
    {
        if ($this->returned_at !== null || $this->due_at === null) {
            return null;
        }

        return (int) today()->diffInDays($this->due_at, false);
    }
}

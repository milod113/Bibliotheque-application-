<?php

namespace App\Models;

use App\Enums\ReservationStatus;
use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'matricule', 'name', 'email', 'phone', 'password', 'role',
        'reader_type', 'service_id', 'locale', 'is_active',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $attributes = ['role' => 'reader', 'locale' => 'fr', 'is_active' => true];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'is_active' => 'boolean',
        ];
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(Loan::class);
    }

    public function isStaff(): bool
    {
        return in_array($this->role, [Role::Agent, Role::Admin], true);
    }

    public function isAdmin(): bool
    {
        return $this->role === Role::Admin;
    }

    public function scopeReaders(Builder $query): Builder
    {
        return $query->where('role', Role::Reader->value);
    }

    /** Books currently held or requested: pending/validated reservations + unreturned loans. */
    public function activeBooksCount(): int
    {
        return $this->reservations()->whereIn('status', ReservationStatus::active())->count()
            + $this->loans()->whereNull('returned_at')->count();
    }

    public function hasOverdueLoans(): bool
    {
        return $this->loans()->overdue()->exists();
    }
}

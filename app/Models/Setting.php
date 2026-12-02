<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Setting extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['key', 'value'];

    public const DEFAULTS = [
        'max_books' => 3,
        'loan_days' => 15,
        'pickup_hours' => 48,
        'renew_days' => 7,
    ];

    public static function int(string $key): int
    {
        $all = Cache::rememberForever('library.settings', fn () => static::query()->pluck('value', 'key')->all());

        return (int) ($all[$key] ?? static::DEFAULTS[$key] ?? 0);
    }

    public static function allValues(): array
    {
        return collect(static::DEFAULTS)->map(fn ($v, $k) => static::int($k))->all();
    }

    public static function put(string $key, int $value): void
    {
        static::query()->updateOrCreate(['key' => $key], ['value' => (string) $value]);
        Cache::forget('library.settings');
    }
}

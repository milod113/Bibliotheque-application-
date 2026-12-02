<?php

namespace App\Enums;

enum ReservationStatus: string
{
    case Pending = 'pending';
    case Validated = 'validated';
    case Loaned = 'loaned';
    case Returned = 'returned';
    case Cancelled = 'cancelled';
    case Rejected = 'rejected';
    case Expired = 'expired';

    /** Statuses that count toward the reader's quota. */
    public static function active(): array
    {
        return [self::Pending->value, self::Validated->value];
    }
}

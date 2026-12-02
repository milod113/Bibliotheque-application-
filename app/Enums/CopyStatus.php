<?php

namespace App\Enums;

enum CopyStatus: string
{
    case Available = 'available';
    case Reserved = 'reserved';
    case Loaned = 'loaned';
    case Maintenance = 'maintenance';
    case Lost = 'lost';
}

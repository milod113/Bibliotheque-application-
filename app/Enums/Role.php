<?php

namespace App\Enums;

enum Role: string
{
    case Reader = 'reader';
    case Agent = 'agent';
    case Admin = 'admin';
}

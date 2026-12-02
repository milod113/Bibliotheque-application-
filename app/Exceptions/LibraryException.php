<?php

namespace App\Exceptions;

use DomainException;

/** A business rule was broken (quota reached, no copy available...). The message is a translation key. */
class LibraryException extends DomainException
{
    public function __construct(string $key, public array $replace = [])
    {
        parent::__construct($key);
    }

    public function translated(): string
    {
        return __($this->getMessage(), $this->replace);
    }
}

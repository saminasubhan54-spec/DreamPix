<?php

declare(strict_types=1);

namespace App\Exceptions;

class ValidationException extends AppException
{
    protected int $statusCode = 422;

    public function __construct(array|string $errorsOrMessage, string $message = 'Validation failed')
    {
        if (is_string($errorsOrMessage)) {
            $this->errors = ['error' => $errorsOrMessage];
            parent::__construct($errorsOrMessage);
        } else {
            $this->errors = $errorsOrMessage;
            parent::__construct($message);
        }
    }
}

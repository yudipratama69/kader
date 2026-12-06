<?php

namespace App\Models;

use Laravel\Sanctum\PersonalAccessToken;

class TokenAksesPribadi extends PersonalAccessToken
{
    protected $table = 'token_akses_pribadi';

    public const CREATED_AT = 'dibuat_pada';
    public const UPDATED_AT = 'diperbarui_pada';

    public function getCreatedAtAttribute()
    {
        return $this->dibuat_pada;
    }
}

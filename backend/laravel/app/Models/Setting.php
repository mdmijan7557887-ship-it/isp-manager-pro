<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    public $incrementing = false;

    protected $fillable = [
        'id',
        'lang',
        'isp_name',
        'phone',
        'address',
        'sms_provider',
        'sms_sender_id',
        'sms_api_key_encrypted',
        'sms_balance',
        'auto_suspend_enabled',
        'grace_days',
    ];

    protected $hidden = ['sms_api_key_encrypted'];

    protected function casts(): array
    {
        return [
            'sms_balance' => 'decimal:2',
            'auto_suspend_enabled' => 'boolean',
            'grace_days' => 'integer',
        ];
    }
}

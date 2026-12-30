<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Router extends Model
{
    protected $fillable = [
        'code', 'name', 'host', 'api_port', 'use_ssl',
        'api_username', 'api_password_encrypted',
        'model', 'routeros_version', 'status',
        'cpu_pct', 'ram_used_mb', 'ram_total_mb',
        'uptime', 'rx_mbps', 'tx_mbps',
        'last_backup_at', 'last_seen_at',
    ];

    protected $hidden = ['api_password_encrypted'];

    protected function casts(): array
    {
        return [
            'api_password_encrypted' => 'encrypted',
            'use_ssl' => 'boolean',
            'last_backup_at' => 'date',
            'last_seen_at' => 'datetime',
        ];
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class);
    }
}

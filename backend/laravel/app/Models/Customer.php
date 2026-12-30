<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    protected $fillable = [
        'customer_code', 'name', 'mobile', 'address', 'nid_number',
        'install_date', 'conn_type', 'username', 'router_password_encrypted',
        'mac_address', 'ip_address', 'local_ip',
        'router_id', 'package_id', 'olt_id',
        'monthly_bill', 'billing_cycle_day', 'expire_date',
        'status', 'is_online', 'session_limit',
    ];

    protected $hidden = ['router_password_encrypted'];

    protected function casts(): array
    {
        return [
            'router_password_encrypted' => 'encrypted',
            'install_date' => 'date',
            'expire_date' => 'date',
            'monthly_bill' => 'decimal:2',
            'is_online' => 'boolean',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function router(): BelongsTo
    {
        return $this->belongsTo(Router::class);
    }

    public function olt(): BelongsTo
    {
        return $this->belongsTo(Olt::class);
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function complaints(): HasMany
    {
        return $this->hasMany(Complaint::class);
    }

    public function totalDue(): float
    {
        return max(0.0, (float) $this->invoices()
            ->whereIn('status', ['Unpaid', 'Partial'])
            ->selectRaw('COALESCE(SUM(amount - paid_amount), 0) as due')
            ->value('due'));
    }
}

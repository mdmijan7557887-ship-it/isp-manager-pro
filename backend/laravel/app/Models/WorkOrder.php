<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkOrder extends Model
{
    protected $fillable = [
        'order_code', 'order_type', 'applicant_name', 'mobile',
        'address', 'package_id', 'assigned_to', 'scheduled_date',
        'cable_meters', 'equipment_note', 'cost', 'status',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'cost' => 'decimal:2',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function technician(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}

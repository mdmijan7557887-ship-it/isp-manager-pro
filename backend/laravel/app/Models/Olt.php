<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Olt extends Model
{
    protected $fillable = [
        'code', 'name', 'area', 'location', 'brand', 'model',
        'type', 'pon_total', 'pon_up', 'onu_active',
        'uplink_via', 'core_info', 'temp_c', 'status', 'notes',
    ];
}

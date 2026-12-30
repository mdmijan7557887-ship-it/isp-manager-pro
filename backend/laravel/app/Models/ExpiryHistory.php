<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExpiryHistory extends Model
{
    public $timestamps = false;

    protected $table = 'expiry_history';

    protected $fillable = [
        'customer_id', 'action', 'reason', 'performed_by', 'created_at',
    ];

    protected function casts(): array
    {
        return ['created_at' => 'datetime'];
    }
}

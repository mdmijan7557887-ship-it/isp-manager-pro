<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id', 'action', 'target_type', 'target_id', 'meta', 'ip_address', 'created_at',
    ];

    protected function casts(): array
    {
        return [
            'meta' => 'array',
            'created_at' => 'datetime',
        ];
    }

    public static function record(?int $userId, string $action, ?string $type = null, ?string $targetId = null, array $meta = []): void
    {
        self::create([
            'user_id' => $userId,
            'action' => $action,
            'target_type' => $type,
            'target_id' => $targetId,
            'meta' => $meta ?: null,
            'ip_address' => request()?->ip(),
        ]);
    }
}

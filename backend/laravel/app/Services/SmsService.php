<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\SmsLog;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class SmsService
{
    public function send(
        string $phone,
        string $message,
        string $type = 'General',
        ?Customer $customer = null,
        ?string $recipientName = null
    ): SmsLog {
        $apiUrl = (string) env('SMS_API_URL', '');
        $apiKey = (string) env('SMS_API_KEY', '');
        $senderId = (string) env('SMS_SENDER_ID', 'SURMANET');

        // Normalize BD mobile format (8801XXXXXXXXX)
        $digits = preg_replace('/\D+/', '', $phone);
        if (str_starts_with($digits, '01') && strlen($digits) === 11) {
            $digits = '88' . $digits;
        }

        $status = 'Queued';
        $gatewayResponse = null;

        if ($apiUrl !== '' && $apiKey !== '' && $apiKey !== 'CHANGE_ME') {
            try {
                $res = Http::timeout(8)->get($apiUrl, [
                    'api_key' => $apiKey,
                    'type' => 'text',
                    'number' => $digits,
                    'senderid' => $senderId,
                    'message' => $message,
                ]);

                $status = $res->successful() ? 'Delivered' : 'Failed';
                $gatewayResponse = substr($res->body(), 0, 250);
            } catch (Throwable $e) {
                $status = 'Failed';
                $gatewayResponse = substr($e->getMessage(), 0, 250);
                Log::warning('SMS dispatch failed', ['to' => $digits, 'error' => $e->getMessage()]);
            }
        } else {
            $gatewayResponse = 'SMS gateway not configured (dry-run)';
        }

        return SmsLog::create([
            'customer_id' => $customer?->id,
            'recipient' => $phone,
            'recipient_name' => $recipientName ?? $customer?->name,
            'sms_type' => $type,
            'message' => $message,
            'gateway_response' => $gatewayResponse,
            'status' => $status,
        ]);
    }
}

<?php

namespace App\Console\Commands;

use App\Models\Customer;
use App\Models\ExpiryHistory;
use App\Services\SmsService;
use Illuminate\Console\Command;

class SendExpiryRemindersCommand extends Command
{
    protected $signature = 'isp:send-expiry-reminders';

    protected $description = 'Send SMS reminders to active customers expiring today or in 3 days';

    public function handle(SmsService $sms): int
    {
        $targets = [
            0 => 'আজ আপনার ইন্টারনেট সংযোগের মেয়াদ শেষ হবে।',
            3 => 'আগামী ৩ দিনের মধ্যে আপনার ইন্টারনেট সংযোগের মেয়াদ শেষ হবে।',
        ];

        $sent = 0;

        foreach ($targets as $daysAhead => $prefix) {
            $date = now()->addDays($daysAhead)->toDateString();

            Customer::where('status', 'Active')
                ->whereDate('expire_date', $date)
                ->chunkById(100, function ($customers) use ($sms, $prefix, $daysAhead, &$sent) {
                    foreach ($customers as $customer) {
                        $due = number_format($customer->totalDue(), 0);
                        $msg = "{$prefix} আইডি: {$customer->customer_code}, বকেয়া: ৳{$due}। সংযোগ চালু রাখতে অনুগ্রহ করে বিল পরিশোধ করুন।";

                        $sms->send($customer->mobile, $msg, 'Expiry Reminder', $customer);

                        ExpiryHistory::create([
                            'customer_id' => $customer->id,
                            'action' => 'Remind',
                            'reason' => "Reminder sent ({$daysAhead}d before expiry)",
                        ]);

                        $sent++;
                    }
                });
        }

        $this->info("Sent {$sent} expiry reminder SMS.");

        return self::SUCCESS;
    }
}

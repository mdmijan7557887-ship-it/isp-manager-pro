<?php

namespace App\Console\Commands;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\ExpiryHistory;
use App\Models\Setting;
use App\Services\MikroTikService;
use App\Services\SmsService;
use Illuminate\Console\Command;

class AutoSuspendExpiredCommand extends Command
{
    protected $signature = 'isp:auto-suspend-expired {--dry-run : List expired users without suspending}';

    protected $description = 'Suspend expired unpaid customers in DB and on MikroTik over private VPN';

    public function handle(MikroTikService $mikrotik, SmsService $sms): int
    {
        $settings = Setting::find(1);
        $enabled = $settings ? $settings->auto_suspend_enabled : (bool) env('ISP_AUTO_SUSPEND_ENABLED', true);

        if (!$enabled && !$this->option('dry-run')) {
            $this->warn('Auto-suspend is disabled in settings.');
            return self::SUCCESS;
        }

        $graceDays = (int) ($settings?->grace_days ?? env('ISP_AUTO_SUSPEND_GRACE_DAYS', 0));
        $cutoff = now()->subDays($graceDays)->toDateString();
        $suspended = 0;

        Customer::with('router', 'package')
            ->where('status', 'Active')
            ->whereDate('expire_date', '<', $cutoff)
            ->chunkById(100, function ($customers) use ($mikrotik, $sms, &$suspended) {
                foreach ($customers as $customer) {
                    $due = $customer->totalDue();
                    if ($due <= 0) {
                        continue;
                    }

                    if ($this->option('dry-run')) {
                        $this->line("[DRY-RUN] Would suspend {$customer->customer_code} ({$customer->username}), due: {$due}");
                        continue;
                    }

                    $routerOk = $mikrotik->suspendCustomer($customer);

                    $customer->update([
                        'status' => 'Suspended',
                        'is_online' => false,
                    ]);

                    ExpiryHistory::create([
                        'customer_id' => $customer->id,
                        'action' => 'AutoSuspend',
                        'reason' => $routerOk
                            ? "Auto-suspended after expiry (due: {$due})"
                            : "Marked suspended in DB; MikroTik sync failed (due: {$due})",
                    ]);

                    $sms->send(
                        $customer->mobile,
                        "আপনার ইন্টারনেট সংযোগ ({$customer->customer_code}) মেয়াদোত্তীর্ণ হওয়ায় সাময়িকভাবে বন্ধ করা হয়েছে। বকেয়া ৳" . number_format($due, 0) . " পরিশোধ করলেই সংযোগ পুনরায় চালু হবে।",
                        'Connection Suspended',
                        $customer
                    );

                    $suspended++;
                }
            });

        ActivityLog::record(null, 'auto_suspend_completed', 'Customer', $cutoff, ['suspended' => $suspended]);
        $this->info("Suspended {$suspended} expired customer(s).");

        return self::SUCCESS;
    }
}

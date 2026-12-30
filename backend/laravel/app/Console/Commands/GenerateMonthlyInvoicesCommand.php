<?php

namespace App\Console\Commands;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Invoice;
use Carbon\Carbon;
use Illuminate\Console\Command;

class GenerateMonthlyInvoicesCommand extends Command
{
    protected $signature = 'isp:generate-monthly-invoices {--month= : Billing month YYYY-MM}';

    protected $description = 'Generate monthly invoices for all active/suspended subscribers without duplicate billing';

    public function handle(): int
    {
        $month = $this->option('month') ?: now()->format('Y-m');
        $created = 0;

        Customer::query()
            ->whereIn('status', ['Active', 'Suspended'])
            ->chunkById(200, function ($customers) use ($month, &$created) {
                foreach ($customers as $customer) {
                    $exists = Invoice::where('customer_id', $customer->id)
                        ->where('billing_month', $month)
                        ->exists();

                    if ($exists) {
                        continue;
                    }

                    $prevDue = (float) Invoice::where('customer_id', $customer->id)
                        ->whereIn('status', ['Unpaid', 'Partial'])
                        ->selectRaw('COALESCE(SUM(amount - paid_amount), 0) as due')
                        ->value('due');
                    $dueDate = Carbon::createFromFormat('Y-m', $month)
                        ->day(min(28, max(1, (int) $customer->billing_cycle_day)))
                        ->addDays(6)
                        ->toDateString();

                    Invoice::create([
                        'invoice_code' => sprintf('INV-%s-%04d', str_replace('-', '', $month), $customer->id),
                        'customer_id' => $customer->id,
                        'billing_month' => $month,
                        'amount' => $customer->monthly_bill,
                        'prev_due' => max(0.0, $prevDue),
                        'paid_amount' => 0,
                        'status' => 'Unpaid',
                        'due_date' => $dueDate,
                    ]);

                    $created++;
                }
            });

        ActivityLog::record(null, 'monthly_invoices_generated', 'Invoice', $month, ['created' => $created]);
        $this->info("Created {$created} invoice(s) for {$month}.");

        return self::SUCCESS;
    }
}

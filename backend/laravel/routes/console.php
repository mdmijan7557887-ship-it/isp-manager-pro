<?php

use Illuminate\Support\Facades\Schedule;

// Monthly invoice generation on the 1st of each month at 06:00 (Asia/Dhaka)
Schedule::command('isp:generate-monthly-invoices')
    ->monthlyOn(1, '06:00')
    ->timezone('Asia/Dhaka')
    ->withoutOverlapping();

// Daily expiry SMS reminders (today & 3 days ahead) at 09:00
Schedule::command('isp:send-expiry-reminders')
    ->dailyAt('09:00')
    ->timezone('Asia/Dhaka')
    ->withoutOverlapping();

// Daily auto-suspend expired unpaid customers at 00:05
Schedule::command('isp:auto-suspend-expired')
    ->dailyAt('00:05')
    ->timezone('Asia/Dhaka')
    ->withoutOverlapping();

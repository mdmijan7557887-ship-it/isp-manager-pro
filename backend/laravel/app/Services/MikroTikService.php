<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Router;
use Illuminate\Support\Facades\Log;
use RouterOS\Client;
use RouterOS\Config;
use RouterOS\Query;
use Throwable;

/**
 * MikroTik RouterOS API wrapper (v6 & v7 compatible via evilfreelancer/routeros-api-php).
 * Always connect over a private WireGuard VPN IP — never expose API port 8728 publicly.
 */
class MikroTikService
{
    private function connect(Router $router): Client
    {
        if (!class_exists(Client::class)) {
            throw new \RuntimeException('Install MikroTik SDK first: composer require evilfreelancer/routeros-api-php');
        }

        $config = new Config([
            'host' => $router->host,
            'user' => $router->api_username,
            'pass' => $router->api_password_encrypted,
            'port' => (int) ($router->api_port ?: env('MIKROTIK_DEFAULT_PORT', 8729)),
            'ssl' => (bool) $router->use_ssl,
            'timeout' => (int) env('MIKROTIK_TIMEOUT', 5),
        ]);

        return new Client($config);
    }

    /**
     * Disable a PPPoE/Hotspot subscriber on MikroTik and kick active session.
     */
    public function suspendCustomer(Customer $customer): bool
    {
        $router = $customer->router;
        if (!$router) {
            return false;
        }

        try {
            $client = $this->connect($router);

            if ($customer->conn_type === 'PPPoE') {
                $secrets = $client->query(
                    (new Query('/ppp/secret/print'))->where('name', $customer->username)
                )->read();

                foreach ($secrets as $row) {
                    $client->query(
                        (new Query('/ppp/secret/set'))
                            ->equal('.id', $row['.id'])
                            ->equal('disabled', 'yes')
                    )->read();
                }

                // Drop active PPPoE session so suspension takes effect immediately
                $active = $client->query(
                    (new Query('/ppp/active/print'))->where('name', $customer->username)
                )->read();

                foreach ($active as $row) {
                    $client->query(
                        (new Query('/ppp/active/remove'))->equal('.id', $row['.id'])
                    )->read();
                }
            } else {
                $users = $client->query(
                    (new Query('/ip/hotspot/user/print'))->where('name', $customer->username)
                )->read();

                foreach ($users as $row) {
                    $client->query(
                        (new Query('/ip/hotspot/user/set'))
                            ->equal('.id', $row['.id'])
                            ->equal('disabled', 'yes')
                    )->read();
                }
            }

            return true;
        } catch (Throwable $e) {
            Log::error('MikroTik suspend failed', [
                'customer_id' => $customer->id,
                'router_id' => $router->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }

    /**
     * Re-enable a suspended PPPoE/Hotspot subscriber on MikroTik.
     */
    public function reactivateCustomer(Customer $customer): bool
    {
        $router = $customer->router;
        if (!$router) {
            return false;
        }

        try {
            $client = $this->connect($router);

            $path = $customer->conn_type === 'PPPoE' ? '/ppp/secret' : '/ip/hotspot/user';
            $rows = $client->query(
                (new Query("{$path}/print"))->where('name', $customer->username)
            )->read();

            foreach ($rows as $row) {
                $q = (new Query("{$path}/set"))
                    ->equal('.id', $row['.id'])
                    ->equal('disabled', 'no');

                if ($customer->package?->mikrotik_profile) {
                    $q->equal('profile', $customer->package->mikrotik_profile);
                }

                $client->query($q)->read();
            }

            return true;
        } catch (Throwable $e) {
            Log::error('MikroTik reactivate failed', [
                'customer_id' => $customer->id,
                'router_id' => $router->id,
                'error' => $e->getMessage(),
            ]);

            return false;
        }
    }
}

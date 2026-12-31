<?php
declare(strict_types=1);

/** Request handling: public endpoints, scheduled jobs, then the signed-in routes. */

require __DIR__ . '/core.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/ompay.php';
require __DIR__ . '/billing.php';
require __DIR__ . '/migrate.php';
require __DIR__ . '/mail.php';
require __DIR__ . '/routes.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

function send(mixed $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Shared-secret check for the scheduled jobs (never a browser session). */
function need_cron_secret(): void
{
    $secret = (string) cfg('cron_secret', '');
    $given = (string) ($_SERVER['HTTP_X_CRON_SECRET'] ?? '');
    if ($secret === '' || !hash_equals($secret, $given)) {
        fail(403, 'Forbidden');
    }
}

/** Emails notifications that have not been sent yet. */
function send_outbox(): int
{
    $admins = array_filter(array_map('trim', explode(',', (string) cfg('admin_emails', ''))));
    $sent = 0;
    $pending = rows('SELECT * FROM notifications WHERE emailed_at IS NULL AND created_at > ? ORDER BY created_at LIMIT 50', [now(-3 * 86400)]);
    foreach ($pending as $n) {
        if ($n['audience'] === 'admin') {
            $to = $admins;
        } else {
            $to = array_column(rows(
                "SELECT contact_email AS e FROM companies WHERE id = ? AND contact_email IS NOT NULL
                 UNION SELECT email FROM users WHERE company_id = ? AND role = 'client'",
                [$n['company_id'], $n['company_id']],
            ), 'e');
        }
        $ok = true;
        $view = notification_view($n);
        foreach (array_unique($to) as $address) {
            $ok = send_mail($address, 'VYRO: ' . $n['title'], $view) && $ok;
        }
        if ($ok) {
            q('UPDATE notifications SET emailed_at = ? WHERE id = ?', [now(), $n['id']]);
            $sent++;
        }
    }
    return $sent;
}

/**
 * Safety net for the schedule: after an ordinary request has been answered,
 * run the billing job if it has not run in the last 15 minutes.
 */
register_shutdown_function(function () {
    try {
        if (!cfg('auto_billing', true) || trim((string) cfg('ompay_api_key', '')) === ''
            || str_contains((string) ($_SERVER['REQUEST_URI'] ?? ''), '/cron/')
            || str_contains((string) ($_SERVER['REQUEST_URI'] ?? ''), '/setup/')
            || !billing_run_if_overdue()) {
            return;
        }
        // Let the visitor go first; the work continues after the response.
        ignore_user_abort(true);
        if (function_exists('litespeed_finish_request')) {
            litespeed_finish_request();
        } elseif (function_exists('fastcgi_finish_request')) {
            fastcgi_finish_request();
        }
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_write_close();
        }
        @set_time_limit(240);
        $summary = run_billing(gateway());
        send_outbox();
        if ($summary['errors']) {
            error_log('billing-run (auto): ' . implode(' | ', $summary['errors']));
        }
    } catch (Throwable $e) {
        error_log('billing-run (auto): ' . $e->getMessage());
    }
});

try {
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $uri = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $pos = strpos($uri, '/api/');
    $path = trim($pos === false ? '' : substr($uri, $pos + 5), '/');

    /* Public: the licence check used by the loader on client websites. */
    if ($path === 'widget-status') {
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Methods: GET, OPTIONS');
        header('Vary: Origin');
        if ($method === 'OPTIONS') {
            send(['ok' => true]);
        }
        $key = (string) ($_GET['key'] ?? '');
        if (!preg_match('/^vyro_pk_[0-9a-f]{32}$/', $key)) {
            send(['active' => false, 'reason' => 'unknown_key']);
        }
        // The website comes from the browser's own headers, not from a
        // parameter, so a page cannot claim to be another domain.
        $site = (string) ($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '');
        try {
            $status = widget_status($key, $site);
        } catch (HttpError $e) {
            throw $e;
        } catch (Throwable $e) {
            error_log('widget-status: ' . $e->getMessage());
            // If our own service has a problem, do not switch paying clients off.
            send(['active' => true, 'degraded' => true, 'products' => []]);
        }
        // Short cache: cheap for busy shops, and a cancelled client is off within minutes.
        header('Cache-Control: public, max-age=300');
        send($status);
    }

    /* Public: the "Book a meeting" form on the website. */
    if ($path === 'meeting') {
        if ($method !== 'POST') {
            fail(405, 'Method not allowed');
        }
        // Only the site's own pages may post here.
        $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
        if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== parse_url(app_url(), PHP_URL_HOST)
            && parse_url($origin, PHP_URL_HOST) !== ($_SERVER['HTTP_HOST'] ?? '')) {
            fail(403, 'Forbidden');
        }
        $in = input();
        $line = fn (string $key, int $max) => mb_substr(trim((string) preg_replace('/[\r\n\t]+/', ' ', (string) ($in[$key] ?? ''))), 0, $max);
        if ($line('website', 200) !== '') {
            send(['success' => true]); // a hidden field only robots fill in
        }
        $name = $line('name', 120);
        $email = $line('email', 200);
        // The website's form has one "phone or email" field.
        $contact = $line('contact', 200);
        if ($email === '' && filter_var($contact, FILTER_VALIDATE_EMAIL)) {
            $email = $contact;
        }
        $hasEmail = (bool) filter_var($email, FILTER_VALIDATE_EMAIL);
        $phone = $line('phone', 50) ?: ($hasEmail && $contact === $email ? '' : $contact);
        if ($name === '' || (!$hasEmail && strlen((string) preg_replace('/\D/', '', $phone)) < 7)) {
            fail(400, 'Please enter your name and a valid email address or phone number.');
        }
        if (!rate_ok('meeting:' . client_ip(), 5, 3600)) {
            fail(429, 'Too many requests. Please try again later or email us directly.');
        }
        $goal = $line('goal', 100) ?: 'Meeting request';
        $when = $line('when', 120) ?: trim(($line('date', 50) ?: 'Flexible') . ' ' . $line('time', 50));
        $admins = array_values(array_filter(array_map('trim', explode(',', (string) cfg('admin_emails', '')))));
        $to = (string) cfg('meeting_to', $admins[0] ?? 'info@' . (parse_url(app_url(), PHP_URL_HOST) ?: 'localhost'));
        $via = ['whatsapp' => 'The visitor chose to send it by WhatsApp as well.', 'email' => 'The visitor chose to send it from their own email as well.'][$line('via', 20)] ?? '';
        $sent = send_mail($to, "New meeting request: $goal - $name", [
            'heading' => 'New meeting request',
            'tone' => 'ok', 'label' => 'Website',
            'body' => mb_substr(trim((string) ($in['message'] ?? '')), 0, 5000) ?: 'No message was added.',
            'rows' => [
                ['Name', $name], ['Email', $hasEmail ? $email : 'Not provided'], ['Phone', $phone ?: 'Not provided'],
                ['Topic', $goal], ['Suggested time', $when],
            ],
            'button' => $hasEmail
                ? ['Reply to ' . $name, 'mailto:' . $email]
                : ['Message ' . $name . ' on WhatsApp', 'https://wa.me/' . preg_replace('/\D/', '', $phone)],
            'note' => trim('Sent from the "Book a Meeting" form on the website. The meeting is not confirmed until you reply. ' . $via),
        ], $hasEmail ? $email : null);
        if (!$sent) {
            fail(502, 'Your request could not be sent. Please email us directly.');
        }
        send(['success' => true]);
    }

    /* Scheduled jobs and setup, protected by the cron secret. */
    if ($path === 'cron/migrate') {
        need_cron_secret();
        send(['applied' => migrate()]);
    }
    if ($path === 'cron/billing-run') {
        need_cron_secret();
        q('UPDATE app_settings SET last_billing_run_at = ? WHERE id = 1', [now()]);
        $summary = run_billing(gateway());
        try {
            $summary['emails'] = send_outbox();
        } catch (Throwable $e) {
            $summary['errors'][] = 'emails: ' . $e->getMessage();
        }
        if ($summary['errors']) {
            error_log('billing-run: ' . implode(' | ', $summary['errors']));
        }
        send($summary, $summary['errors'] ? 207 : 200);
    }
    if ($path === 'cron/ompay-check') {
        // Diagnostic: which OMPAY system (if any) accepts the configured keys.
        need_cron_secret();
        $rawKey = (string) cfg('ompay_api_key', '');
        $rawSecret = (string) cfg('ompay_api_secret', '');
        $key = trim($rawKey);
        $secret = trim($rawSecret);
        $report = [
            'configured_system' => (string) cfg('ompay_base_url', ''),
            'key_present' => $key !== '',
            'secret_present' => $secret !== '',
            'key_had_extra_spaces' => $rawKey !== $key,
            'secret_had_extra_spaces' => $rawSecret !== $secret,
            'key_and_secret_identical' => $key !== '' && $key === $secret,
        ];
        if ($key !== '' && $secret !== '') {
            $systems = ['live' => 'https://api.truepay.ompay.om', 'sandbox' => 'https://api.sandbox.truepay.ompay.om'];
            foreach ($systems as $name => $base) {
                $report[$name] = (new Ompay($base, $key, $secret))->probe();
                // The same pair the other way round, in case they were pasted into the wrong boxes.
                $report[$name . '_swapped'] = (new Ompay($base, $secret, $key))->probe()['accepted'];
            }
        }
        send($report);
    }
    if ($path === 'setup/admin') {
        need_cron_secret();
        $email = strtolower(in_str('email', 200));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            fail(400, 'A valid email is required');
        }
        $id = val('SELECT id FROM users WHERE email = ?', [$email]);
        if (!$id) {
            $id = uuid();
            // The account starts with a random password nobody knows; the link sets the real one.
            q("INSERT INTO users (id, email, password_hash, role, created_at) VALUES (?,?,?,'admin',?)",
                [$id, $email, password_hash(random_token(), PASSWORD_DEFAULT), now()]);
        } elseif (val('SELECT role FROM users WHERE id = ?', [$id]) !== 'admin') {
            fail(409, 'That email belongs to a client account.');
        }
        send(['set_password_url' => password_reset_link((string) $id, 24)]);
    }

    $handler = routes()["$method $path"] ?? null;
    if (!$handler) {
        fail(404, 'Not found');
    }
    send($handler());
} catch (HttpError $e) {
    send(['error' => $e->getMessage()], $e->status);
} catch (Throwable $e) {
    // Never leak internals (SQL, file paths, gateway messages) to the browser.
    error_log('api: ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    send(['error' => 'Something went wrong. Please try again.'], 500);
}

<?php
// Example: Installing and Using Composer Packages in phpTinker
//
// STEP 1: Install a Composer Package
// -----------------------------------
// 1. Click the Settings button (gear icon) in the activity bar
// 2. Scroll to "Composer Packages" section
// 3. Click "Install Package" button
// 4. Enter package name (e.g., "illuminate/collections" or "vlucas/phpdotenv")
// 5. Wait for installation to complete
//
// STEP 2: Use the Package
// ------------------------
// The autoloader is automatically loaded, so you can use packages directly!

// Example 1: Using Laravel Collections (illuminate/collections)
// Install: illuminate/collections
use Illuminate\Support\Collection;

// Note: collect() helper is not available, use Collection::make() instead
$numbers = Collection::make([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); // $numbers

$filtered = $numbers->filter(function($n) {
    return $n % 2 === 0;
})->map(function($n) {
    return $n * 2;
})->values(); // $filtered

$sum = $numbers->sum(); // $sum
$average = $numbers->avg(); // $average

// Example 2: Working with arrays using Collections
$users = Collection::make([
    ['name' => 'Alice', 'age' => 28, 'active' => true],
    ['name' => 'Bob', 'age' => 32, 'active' => false],
    ['name' => 'Charlie', 'age' => 25, 'active' => true],
    ['name' => 'Diana', 'age' => 29, 'active' => true],
]); // $users

$activeUsers = $users->where('active', true)->pluck('name'); // $activeUsers
$groupedByAge = $users->groupBy(function($user) {
    return $user['age'] < 30 ? 'young' : 'old';
}); // $groupedByAge

// Example 3: Using Carbon for Date/Time (nesbot/carbon)
// Install: nesbot/carbon
use Carbon\Carbon;

$now = Carbon::now(); // $now
$nextWeek = Carbon::now()->addWeek(); // $nextWeek
$diff = $now->diffForHumans($nextWeek); // $diff

// Example 4: Using Monolog for Logging (monolog/monolog)
// Install: monolog/monolog
use Monolog\Logger;
use Monolog\Handler\StreamHandler;

$log = new Logger('phptinker');
$log->pushHandler(new StreamHandler('php://stdout', Logger::DEBUG));
$log->info('This is an info message');
$log->warning('This is a warning');

// Example 5: Using Guzzle HTTP Client (guzzlehttp/guzzle)
// Install: guzzlehttp/guzzle
// Note: This requires internet connection
/*
use GuzzleHttp\Client;

$client = new Client();
$response = $client->get('https://api.github.com/users/octocat');
$data = json_decode($response->getBody(), true); // $data
*/

// Example 6: Using Symfony Console Components (symfony/console)
// Install: symfony/console
/*
use Symfony\Component\Console\Application;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;

$app = new Application();
$app->run();
*/

echo "\n=== Composer Package Examples ===\n";
echo "Collections sum: " . $sum . "\n";
echo "Collections average: " . number_format($average, 2) . "\n";
echo "Active users: " . $activeUsers->implode(', ') . "\n";
echo "Current time: " . $now->format('Y-m-d H:i:s') . "\n";


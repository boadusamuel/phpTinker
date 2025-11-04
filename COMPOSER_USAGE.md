# Using Composer Packages in phpTinker

## How to Install Composer Packages

1. **Open Settings Panel**
   - Click the Settings button (gear icon) in the activity bar on the left
   - Or use the keyboard shortcut if configured

2. **Navigate to Composer Packages Section**
   - Scroll down in the settings panel
   - Find the "Composer Packages" section

3. **Install a Package**
   - Click the "Install Package" button
   - Enter the package name (e.g., `illuminate/collections` or `nesbot/carbon`)
   - Wait for installation to complete
   - The package will be installed in your user data directory

4. **Use the Package**
   - The autoloader is automatically loaded when you run code
   - Simply use `use` statements or instantiate classes directly
   - No need to manually `require` the autoloader

## Popular Packages to Try

### 1. Laravel Collections
```bash
Package: illuminate/collections
```
```php
use Illuminate\Support\Collection;

// Note: collect() is a Laravel global helper that may not be available
// Use Collection::make() or new Collection() instead
$collection = Collection::make([1, 2, 3, 4, 5]);
// Or: $collection = new Collection([1, 2, 3, 4, 5]);

$sum = $collection->sum();
$filtered = $collection->filter(fn($n) => $n % 2 === 0);
```

### 2. Carbon (Date/Time)
```bash
Package: nesbot/carbon
```
```php
use Carbon\Carbon;

$now = Carbon::now();
$nextWeek = Carbon::now()->addWeek();
$formatted = $now->format('Y-m-d H:i:s');
```

### 3. Monolog (Logging)
```bash
Package: monolog/monolog
```
```php
use Monolog\Logger;
use Monolog\Handler\StreamHandler;

$log = new Logger('phptinker');
$log->pushHandler(new StreamHandler('php://stdout', Logger::DEBUG));
$log->info('Hello from Monolog!');
```

### 4. Guzzle HTTP Client
```bash
Package: guzzlehttp/guzzle
```
```php
use GuzzleHttp\Client;

$client = new Client();
$response = $client->get('https://api.github.com/users/octocat');
$data = json_decode($response->getBody(), true);
```

### 5. PHP Dotenv
```bash
Package: vlucas/phpdotenv
```
```php
use Dotenv\Dotenv;

$dotenv = Dotenv::createImmutable(__DIR__);
$dotenv->load();
$value = $_ENV['MY_KEY'];
```

## Example: Complete Workflow

### Step 1: Install Illuminate Collections
1. Go to Settings → Composer Packages
2. Click "Install Package"
3. Enter: `illuminate/collections`
4. Wait for installation

### Step 2: Use in Code
```php
<?php
// Collections are automatically available after installation
$numbers = collect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

// Filter even numbers, multiply by 2, and sum
$result = $numbers
    ->filter(fn($n) => $n % 2 === 0)
    ->map(fn($n) => $n * 2)
    ->sum();

echo "Result: " . $result . "\n";
```

## Notes

- Packages are installed per-user in the app's data directory
- The autoloader is automatically loaded - no manual `require` needed
- You can install multiple packages
- View installed packages in the Settings panel
- Packages persist across app restarts


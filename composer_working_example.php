<?php
// Working Example: Using Composer Packages in phpTinker
// Make sure you've installed the packages via Settings > Composer Packages

// 1. Laravel Collections
use Illuminate\Support\Collection;

// Note: collect() helper is not available in standalone package
// Use Collection::make() or new Collection() instead
$collection = Collection::make([1, 2, 3, 4, 5]); // $collection

$sum = $collection->sum(); // $sum
$filtered = $collection->filter(fn($n) => $n % 2 === 0); // $filtered
$avg = $collection->avg(); // $avg
$max = $collection->max(); // $max

// Working with arrays
$users = Collection::make([
    ['name' => 'Alice', 'age' => 28],
    ['name' => 'Bob', 'age' => 32],
    ['name' => 'Charlie', 'age' => 25],
]); // $users

$names = $users->pluck('name'); // $names
$grouped = $users->groupBy(function($user) {
    return $user['age'] < 30 ? 'young' : 'old';
}); // $grouped

// 2. Carbon Date/Time
use Carbon\Carbon;

$now = Carbon::now(); // $now
$nextWeek = Carbon::now()->addWeek(); // $nextWeek
$formatted = $now->format('Y-m-d H:i:s'); // $formatted
$diff = $now->diffForHumans($nextWeek); // $diff

echo "=== Collections ===\n";
echo "Sum: " . $sum . "\n";
echo "Average: " . number_format($avg, 2) . "\n";
echo "Max: " . $max . "\n";
echo "Names: " . $names->implode(', ') . "\n";

echo "\n=== Carbon ===\n";
echo "Now: " . $formatted . "\n";
echo "Next week: " . $nextWeek->format('Y-m-d H:i:s') . "\n";
echo "Difference: " . $diff . "\n";


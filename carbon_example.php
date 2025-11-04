<?php
use Carbon\Carbon;

$now = Carbon::now(); // $now
$nextWeek = Carbon::now()->addWeek(); // $nextWeek
$formatted = $now->format('Y-m-d H:i:s'); // $formatted

// Display the results
echo "Current time: " . $formatted . "\n";
echo "Next week: " . $nextWeek->format('Y-m-d H:i:s') . "\n";
echo "Difference: " . $now->diffForHumans($nextWeek) . "\n";

// You can also use magic comments to see values inline (check the right panel)
// The magic comments (// $now, // $nextWeek, etc.) will show values in the output panel


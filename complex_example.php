<?php
// Complex PHP Example for phpTinker Testing
// This demonstrates various PHP features and capabilities

echo "=== Complex PHP Example ===\n\n";

// 1. Array manipulation with magic comments
$users = [
    ['id' => 1, 'name' => 'Alice', 'age' => 28, 'skills' => ['PHP', 'JavaScript']],
    ['id' => 2, 'name' => 'Bob', 'age' => 32, 'skills' => ['Python', 'Go']],
    ['id' => 3, 'name' => 'Charlie', 'age' => 25, 'skills' => ['PHP', 'Python', 'Rust']],
    ['id' => 4, 'name' => 'Diana', 'age' => 29, 'skills' => ['JavaScript', 'TypeScript']],
]; // $users

// 2. Array filtering and mapping
$phpDevelopers = array_filter($users, function($user) {
    return in_array('PHP', $user['skills']);
}); // $phpDevelopers

$names = array_map(function($user) {
    return $user['name'];
}, $users); // $names

// 3. Array reduction
$totalAge = array_reduce($users, function($carry, $user) {
    return $carry + $user['age'];
}, 0); // $totalAge

$averageAge = $totalAge / count($users); // $averageAge

// 4. Grouping by skill
$skillsMap = [];
foreach ($users as $user) {
    foreach ($user['skills'] as $skill) {
        if (!isset($skillsMap[$skill])) {
            $skillsMap[$skill] = [];
        }
        $skillsMap[$skill][] = $user['name'];
    }
} // $skillsMap

// 5. Sorting
$sortedByAge = $users;
usort($sortedByAge, function($a, $b) {
    return $a['age'] <=> $b['age'];
}); // $sortedByAge

// 6. Class definition and usage
class Product {
    private $name;
    private $price;
    private $discount;
    
    public function __construct($name, $price, $discount = 0) {
        $this->name = $name;
        $this->price = $price;
        $this->discount = $discount;
    }
    
    public function getName() {
        return $this->name;
    }
    
    public function getFinalPrice() {
        return $this->price * (1 - $this->discount / 100);
    }
    
    public function getDiscountAmount() {
        return $this->price * ($this->discount / 100);
    }
}

$products = [
    new Product('Laptop', 1200, 10),
    new Product('Mouse', 25, 0),
    new Product('Keyboard', 75, 15),
    new Product('Monitor', 300, 20),
]; // $products

$totalSavings = array_reduce($products, function($carry, $product) {
    return $carry + $product->getDiscountAmount();
}, 0); // $totalSavings

// 7. String manipulation
$text = "Hello, World! This is a test string for manipulation.";
$words = explode(' ', $text); // $words
$wordCount = count($words); // $wordCount
$reversed = strrev($text); // $reversed
$uppercase = strtoupper($text); // $uppercase

// 8. Date/Time operations
$now = new DateTime(); // $now
$future = clone $now;
$future->modify('+30 days'); // $future
$interval = $now->diff($future); // $interval

// 9. Regular expressions
$emails = [
    'user@example.com',
    'invalid-email',
    'another@test.org',
    'not-an-email',
    'test@domain.co.uk',
]; // $emails

$validEmails = array_filter($emails, function($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}); // $validEmails

// 10. Nested data structures
$company = [
    'name' => 'TechCorp',
    'departments' => [
        'engineering' => [
            'manager' => 'Alice',
            'employees' => 15,
            'budget' => 500000,
        ],
        'sales' => [
            'manager' => 'Bob',
            'employees' => 8,
            'budget' => 300000,
        ],
        'marketing' => [
            'manager' => 'Charlie',
            'employees' => 5,
            'budget' => 200000,
        ],
    ],
]; // $company

$totalEmployees = array_sum(array_column($company['departments'], 'employees')); // $totalEmployees
$totalBudget = array_sum(array_column($company['departments'], 'budget')); // $totalBudget

// 11. Generator function
function fibonacci($limit) {
    $a = 0;
    $b = 1;
    yield $a;
    yield $b;
    
    for ($i = 2; $i < $limit; $i++) {
        $temp = $a + $b;
        $a = $b;
        $b = $temp;
        yield $b;
    }
}

$fibNumbers = iterator_to_array(fibonacci(10)); // $fibNumbers

// 12. Closure and higher-order functions
$multiplier = function($factor) {
    return function($number) use ($factor) {
        return $number * $factor;
    };
};

$double = $multiplier(2); // $double
$triple = $multiplier(3); // $triple
$numbers = [1, 2, 3, 4, 5]; // $numbers
$doubled = array_map($double, $numbers); // $doubled

// 13. Error handling
try {
    $result = 10 / 0;
} catch (DivisionByZeroError $e) {
    $divisionError = $e->getMessage(); // $divisionError
}

// 14. JSON encoding/decoding
$jsonData = json_encode($users, JSON_PRETTY_PRINT); // $jsonData
$decoded = json_decode($jsonData, true); // $decoded

// 15. Array operations
$array1 = [1, 2, 3, 4, 5];
$array2 = [4, 5, 6, 7, 8];
$intersection = array_intersect($array1, $array2); // $intersection
$union = array_unique(array_merge($array1, $array2)); // $union
$difference = array_diff($array1, $array2); // $difference

echo "\n=== Example Complete ===\n";
echo "Total users: " . count($users) . "\n";
echo "PHP developers: " . count($phpDevelopers) . "\n";
echo "Average age: " . number_format($averageAge, 2) . "\n";
echo "Total employees: " . $totalEmployees . "\n";
echo "Total budget: $" . number_format($totalBudget, 2) . "\n";


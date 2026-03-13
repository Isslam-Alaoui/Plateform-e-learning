<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';

use App\Models\QuizAttempt;

$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$attempts = QuizAttempt::all();
echo "Total attempts: " . $attempts->count() . "\n";
foreach ($attempts as $attempt) {
    echo "ID: {$attempt->id}, User: {$attempt->user_id}, Quiz: {$attempt->quiz_id}, Passed: " . ($attempt->passed ? 'Yes' : 'No') . "\n";
}

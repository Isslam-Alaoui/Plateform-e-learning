<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'E-Learning API',
        'version' => '1.0.0',
        'documentation' => '/api/documentation'
    ]);
});

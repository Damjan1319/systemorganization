<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\RepairController;
use App\Http\Controllers\Api\StatisticsController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\PhoneCallController;
use App\Http\Controllers\Api\AppointmentController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Companies
    Route::apiResource('companies', CompanyController::class);
    
    // Repairs
    Route::apiResource('repairs', RepairController::class);
    
    // Phone Calls
    Route::apiResource('phone-calls', PhoneCallController::class);
    
    // Appointments
    Route::apiResource('appointments', AppointmentController::class);
    
    // Statistics
    Route::get('/statistics', [StatisticsController::class, 'index']);
    Route::get('/statistics/company/{id}', [StatisticsController::class, 'company']);
    
    // Admin routes
    Route::middleware('admin')->group(function () {
        Route::post('/admin/users', [AdminController::class, 'createUser']);
        Route::get('/admin/users', [AdminController::class, 'listUsers']);
        Route::get('/admin/companies', [AdminController::class, 'listAllCompanies']);
    });
});


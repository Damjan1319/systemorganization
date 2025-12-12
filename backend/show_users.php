<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\User;

echo "=== AKTIVNI NALOZI ===\n\n";

$users = User::with(['company', 'managedCompanies'])->get();

foreach ($users as $user) {
    echo "ID: {$user->id}\n";
    echo "Email: {$user->email}\n";
    echo "Ime: {$user->name}\n";
    echo "Uloga: {$user->role}\n";
    
    if ($user->company) {
        echo "Kompanija: {$user->company->name} (ID: {$user->company_id})\n";
    } else {
        echo "Kompanija: Nema\n";
    }
    
    if ($user->managedCompanies && $user->managedCompanies->count() > 0) {
        echo "Upravlja kompanijama: " . $user->managedCompanies->pluck('name')->join(', ') . "\n";
    }
    
    // Određivanje lozinke
    $password = 'password'; // Podrazumevana lozinka
    if ($user->email === 'admin@example.com') {
        $password = 'password';
    } elseif ($user->company && str_ends_with($user->email, '@company.local')) {
        // Za korisnike kompanija, lozinka je ono što je admin uneo ili 'password'
        $password = 'password'; // Može biti drugačija ako je admin uneo
    }
    
    echo "Lozinka: {$password}\n";
    echo "---\n\n";
}


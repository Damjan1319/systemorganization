<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('phone_calls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('company_id')->constrained()->onDelete('cascade');
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade'); // Admin koji je uneo poziv
            $table->string('phone_number', 50); // Broj sa kojeg je pozvan
            $table->string('caller_name', 255); // Ime i prezime osobe koja je pozvala
            $table->timestamp('call_date'); // Datum i vreme poziva
            $table->text('description'); // Opis radnje preko telefona
            $table->integer('duration_seconds')->default(0); // Vreme trajanja poziva u sekundama
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('phone_calls');
    }
};

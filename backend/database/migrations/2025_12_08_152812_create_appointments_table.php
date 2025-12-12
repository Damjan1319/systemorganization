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
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('created_by')->constrained('users')->onDelete('cascade'); // Admin koji je kreirao
            $table->string('title', 255); // Naslov obaveze
            $table->text('description')->nullable(); // Opis obaveze
            $table->timestamp('appointment_date'); // Datum i vreme obaveze
            $table->string('color', 7)->default('#3498db'); // Boja za prikaz u kalendaru
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};

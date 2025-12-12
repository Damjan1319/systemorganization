<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasFactory;

    protected $fillable = [
        'created_by',
        'company_id',
        'custom_company',
        'title',
        'description',
        'appointment_date',
        'color',
    ];

    protected $casts = [
        'appointment_date' => 'datetime',
    ];

    /**
     * Get the admin who created this appointment
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the company this appointment is for (if from list)
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}

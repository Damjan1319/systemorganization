<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'street',
        'number',
        'budget',
        'is_active',
        'call_count', // Zadržano za backward compatibility, ali se ne koristi direktno
    ];

    protected $casts = [
        'budget' => 'decimal:2',
        'is_active' => 'boolean',
        'call_count' => 'integer',
    ];

    // call_count se računa dinamički, ne dodajemo ga u appends jer može da pravi problem

    /**
     * Get all users belonging to this company
     */
    public function users()
    {
        return $this->hasMany(User::class);
    }

    /**
     * Get all admins managing this company
     */
    public function admins()
    {
        return $this->belongsToMany(User::class, 'admin_company');
    }

    /**
     * Get all repairs for this company
     */
    public function repairs()
    {
        return $this->hasMany(Repair::class);
    }

    /**
     * Get all phone calls for this company
     */
    public function phoneCalls()
    {
        return $this->hasMany(PhoneCall::class);
    }

    /**
     * Get all appointments for this company
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    /**
     * Get total spent credits
     */
    public function getTotalSpentAttribute(): float
    {
        return $this->repairs()->where('status', 'zavrseno')->sum('price');
    }

    /**
     * Get remaining budget
     */
    public function getRemainingBudgetAttribute(): float
    {
        return $this->budget - $this->total_spent;
    }

    /**
     * Get call count dynamically from phone_calls table
     */
    public function getCallCountAttribute(): int
    {
        return $this->phoneCalls()->count();
    }
}

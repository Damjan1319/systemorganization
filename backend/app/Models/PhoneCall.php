<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PhoneCall extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_id',
        'created_by',
        'phone_number',
        'caller_name',
        'call_date',
        'description',
        'duration_seconds',
    ];

    protected $casts = [
        'call_date' => 'datetime',
        'duration_seconds' => 'integer',
    ];

    /**
     * Get the company this call belongs to
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }

    /**
     * Get the admin who created this call record
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

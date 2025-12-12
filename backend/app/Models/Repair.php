<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Repair extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'company_id',
        'title',
        'category',
        'status',
        'description',
        'price',
        'date',
        'completed_at',
        'is_urgent',
    ];

    protected $casts = [
        'price' => 'float',
        'date' => 'date',
        'completed_at' => 'datetime',
        'is_urgent' => 'boolean',
    ];

    /**
     * Get the user who reported this repair
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the company this repair belongs to
     */
    public function company()
    {
        return $this->belongsTo(Company::class);
    }
}

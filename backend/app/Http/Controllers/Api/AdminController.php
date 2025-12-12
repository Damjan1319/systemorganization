<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Company;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdminController extends Controller
{
    public function createUser(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,user',
            'company_id' => 'nullable|exists:companies,id',
            'managed_company_ids' => 'nullable|array',
            'managed_company_ids.*' => 'exists:companies,id',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
            'company_id' => $request->company_id,
        ]);

        // Attach managed companies if admin
        if ($request->role === 'admin' && $request->has('managed_company_ids')) {
            $user->managedCompanies()->attach($request->managed_company_ids);
        }

        return response()->json($user->load(['company', 'managedCompanies']), 201);
    }

    public function listUsers(Request $request)
    {
        $users = User::with(['company', 'managedCompanies'])->get();
        return response()->json($users);
    }

    public function listAllCompanies(Request $request)
    {
        $companies = Company::with(['users', 'admins', 'repairs'])->get();
        return response()->json($companies);
    }
}

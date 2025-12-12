<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class CompanyController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->isSuperAdmin()) {
            $companies = Company::with(['users', 'repairs'])->get();
        } elseif ($user->isAdmin()) {
            $companies = $user->managedCompanies()->with(['users', 'repairs'])->get();
        } else {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($companies);
    }

    public function store(Request $request)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isSuperAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'name' => 'required|string|max:255',
            'street' => 'required|string|max:255',
            'number' => 'required|string|max:50',
            'budget' => 'required|numeric|min:0',
            'is_active' => 'boolean',
            'company_password' => 'nullable|string|min:8',
        ]);

        $company = Company::create($request->only([
            'name', 'street', 'number', 'budget', 'is_active'
        ]));

        // If admin created, attach to admin
        if ($request->user()->isAdmin()) {
            $request->user()->managedCompanies()->attach($company->id);
        }

        // Automatically create a user account for the company
        $companyEmail = strtolower(str_replace(' ', '', $company->name)) . '@company.local';
        $companyPassword = $request->company_password ?? 'password';
        $companyUser = User::create([
            'name' => $company->name . ' - Upravnik',
            'email' => $companyEmail,
            'password' => Hash::make($companyPassword),
            'role' => 'user',
            'company_id' => $company->id,
        ]);

        return response()->json($company->load(['users', 'repairs']), 201);
    }

    public function show(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::with(['users', 'repairs', 'admins'])->findOrFail($id);

        if ($user->isSuperAdmin()) {
            return response()->json($company);
        } elseif ($user->isAdmin()) {
            if (!$user->managedCompanies->contains($id)) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
            return response()->json($company);
        } else {
            if ($user->company_id != $id) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
            return response()->json($company);
        }
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::findOrFail($id);

        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($id))) {
            $request->validate([
                'name' => 'sometimes|string|max:255',
                'street' => 'sometimes|string|max:255',
                'number' => 'sometimes|string|max:50',
                'budget' => 'sometimes|numeric|min:0',
                'is_active' => 'sometimes|boolean',
                // call_count se ne može direktno ažurirati - računa se dinamički iz phone_calls
            ]);

            $company->update($request->only([
                'name', 'street', 'number', 'budget', 'is_active'
            ]));

            return response()->json($company);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::findOrFail($id);

        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($id))) {
            $company->delete();
            return response()->json(['message' => 'Company deleted successfully']);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }
}

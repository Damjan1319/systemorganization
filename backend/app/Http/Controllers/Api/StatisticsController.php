<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Repair;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StatisticsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->isSuperAdmin()) {
            $companies = Company::all();
            $totalBudget = $companies->sum('budget');
            $totalSpent = Repair::where('status', 'zavrseno')->sum('price');
            $totalRepairs = Repair::count();
            $activeCompanies = Company::where('is_active', true)->count();
        } elseif ($user->isAdmin()) {
            $companyIds = $user->managedCompanies->pluck('id');
            $companies = Company::whereIn('id', $companyIds)->get();
            $totalBudget = $companies->sum('budget');
            $totalSpent = Repair::whereIn('company_id', $companyIds)
                ->where('status', 'zavrseno')
                ->sum('price');
            $totalRepairs = Repair::whereIn('company_id', $companyIds)->count();
            $activeCompanies = $companies->where('is_active', true)->count();
        } else {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Monthly credit usage
        $driver = DB::connection()->getDriverName();
        if ($driver === 'sqlite') {
            $monthlyUsage = Repair::select(
                DB::raw('CAST(strftime("%Y", created_at) AS INTEGER) as year'),
                DB::raw('CAST(strftime("%m", created_at) AS INTEGER) as month'),
                DB::raw('SUM(price) as total')
            )
                ->where('status', 'zavrseno')
                ->when(!$user->isSuperAdmin(), function ($query) use ($user) {
                    $companyIds = $user->managedCompanies->pluck('id');
                    return $query->whereIn('company_id', $companyIds);
                })
                ->groupBy(DB::raw('strftime("%Y", created_at)'), DB::raw('strftime("%m", created_at)'))
                ->orderBy('year', 'desc')
                ->orderBy('month', 'desc')
                ->limit(12)
                ->get();
        } else {
            $monthlyUsage = Repair::select(
                DB::raw('YEAR(created_at) as year'),
                DB::raw('MONTH(created_at) as month'),
                DB::raw('SUM(price) as total')
            )
                ->where('status', 'zavrseno')
                ->when(!$user->isSuperAdmin(), function ($query) use ($user) {
                    $companyIds = $user->managedCompanies->pluck('id');
                    return $query->whereIn('company_id', $companyIds);
                })
                ->groupBy('year', 'month')
                ->orderBy('year', 'desc')
                ->orderBy('month', 'desc')
                ->limit(12)
                ->get();
        }

        return response()->json([
            'total_budget' => $totalBudget,
            'total_spent' => $totalSpent,
            'remaining_budget' => $totalBudget - $totalSpent,
            'total_repairs' => $totalRepairs,
            'active_companies' => $activeCompanies,
            'monthly_usage' => $monthlyUsage,
        ]);
    }

    public function company(Request $request, $id)
    {
        $user = $request->user();
        $company = Company::findOrFail($id);

        // Check authorization
        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($id))) {
            $repairs = Repair::where('company_id', $id)->get();
            $totalSpent = $repairs->where('status', 'zavrseno')->sum('price');
            $remainingBudget = $company->budget - $totalSpent;

            // Monthly usage for this company
            $driver = DB::connection()->getDriverName();
            if ($driver === 'sqlite') {
                $monthlyUsage = Repair::select(
                    DB::raw('CAST(strftime("%Y", created_at) AS INTEGER) as year'),
                    DB::raw('CAST(strftime("%m", created_at) AS INTEGER) as month'),
                    DB::raw('SUM(price) as total')
                )
                    ->where('company_id', $id)
                    ->where('status', 'zavrseno')
                    ->groupBy(DB::raw('strftime("%Y", created_at)'), DB::raw('strftime("%m", created_at)'))
                    ->orderBy('year', 'desc')
                    ->orderBy('month', 'desc')
                    ->limit(12)
                    ->get();
            } else {
                $monthlyUsage = Repair::select(
                    DB::raw('YEAR(created_at) as year'),
                    DB::raw('MONTH(created_at) as month'),
                    DB::raw('SUM(price) as total')
                )
                    ->where('company_id', $id)
                    ->where('status', 'zavrseno')
                    ->groupBy('year', 'month')
                    ->orderBy('year', 'desc')
                    ->orderBy('month', 'desc')
                    ->limit(12)
                    ->get();
            }

            return response()->json([
                'company' => $company,
                'total_spent' => $totalSpent,
                'remaining_budget' => $remainingBudget,
                'total_repairs' => $repairs->count(),
                'call_count' => $company->call_count,
                'monthly_usage' => $monthlyUsage,
            ]);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }
}

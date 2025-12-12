<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Repair;
use App\Models\Company;
use Illuminate\Http\Request;

class RepairController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Repair::with(['user', 'company']);

        if ($user->isSuperAdmin()) {
            // Super admin sees all
        } elseif ($user->isAdmin()) {
            $companyIds = $user->managedCompanies->pluck('id');
            $query->whereIn('company_id', $companyIds);
        } else {
            // Regular user sees only their repairs
            $query->where('user_id', $user->id);
        }

        // Filter by status if provided
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by company if provided
        if ($request->has('company_id')) {
            $query->where('company_id', $request->company_id);
        }

        // Filter by urgent if provided
        if ($request->has('is_urgent')) {
            $query->where('is_urgent', $request->is_urgent);
        }

        // Filter by date range if provided
        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // Filter by repair date (completed_at) if provided
        if ($request->has('repair_date_from')) {
            $query->whereDate('completed_at', '>=', $request->repair_date_from);
        }
        if ($request->has('repair_date_to')) {
            $query->whereDate('completed_at', '<=', $request->repair_date_to);
        }

        return response()->json($query->orderBy('created_at', 'desc')->get());
    }

    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->isUser()) {
            // User creating repair
            $request->validate([
                'title' => 'nullable|string|max:255',
                'category' => 'required|in:racunari,video_nadzor,mreze,elektrika,ostalo',
                'description' => 'required|string',
                'is_urgent' => 'boolean',
                'company_id' => 'required|exists:companies,id',
            ]);

            // Check if user belongs to company
            if ($user->company_id != $request->company_id) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }

            $repair = Repair::create([
                'user_id' => $user->id,
                'company_id' => $request->company_id,
                'title' => $request->title ?? null,
                'category' => $request->category,
                'description' => $request->description,
                'is_urgent' => $request->is_urgent ?? false,
                'date' => now(),
                'status' => 'novo',
            ]);

        } elseif ($user->isAdmin() || $user->isSuperAdmin()) {
            // Admin creating repair record
            $request->validate([
                'user_id' => 'required|exists:users,id',
                'company_id' => 'required|exists:companies,id',
                'description' => 'required|string',
                'price' => 'required|numeric|min:0',
                'date' => 'required|date',
                'is_urgent' => 'boolean',
                'status' => 'sometimes|in:novo,u_radu,zavrseno',
            ]);

            $repair = Repair::create($request->all());
        } else {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($repair->load(['user', 'company']), 201);
    }

    public function show(Request $request, $id)
    {
        $user = $request->user();
        $repair = Repair::with(['user', 'company'])->findOrFail($id);

        if ($user->isSuperAdmin()) {
            return response()->json($repair);
        } elseif ($user->isAdmin()) {
            if (!$user->managedCompanies->contains($repair->company_id)) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
            return response()->json($repair);
        } else {
            if ($repair->user_id != $user->id) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
            return response()->json($repair);
        }
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();
        $repair = Repair::findOrFail($id);

        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($repair->company_id))) {
            $request->validate([
                'status' => 'sometimes|in:novo,u_radu,zavrseno',
                'title' => 'sometimes|string|max:255',
                'category' => 'sometimes|in:racunari,video_nadzor,mreze,elektrika,ostalo',
                'description' => 'sometimes|string',
                'price' => 'sometimes|numeric|min:0',
                'date' => 'sometimes|date',
                'is_urgent' => 'sometimes|boolean',
            ]);

            // Osiguraj da se cena čuva tačno kako je uneta
            $updateData = $request->only(['status', 'title', 'description', 'date', 'is_urgent', 'category']);
            if ($request->has('price')) {
                // Koristi (float) umesto automatske konverzije da se izbegne decimal rounding
                $updateData['price'] = (float) $request->price;
            }
            
            // Automatski postavi completed_at kada se status promeni na zavrseno
            if ($request->has('status') && $request->status === 'zavrseno' && $repair->status !== 'zavrseno') {
                $updateData['completed_at'] = now();
            } elseif ($request->has('status') && $request->status !== 'zavrseno' && $repair->status === 'zavrseno') {
                // Ako se status promeni sa zavrseno na nešto drugo, obriši completed_at
                $updateData['completed_at'] = null;
            }
            
            // Ako se ručno postavlja completed_at
            if ($request->has('completed_at')) {
                $updateData['completed_at'] = $request->completed_at;
            }
            
            $repair->update($updateData);

            return response()->json($repair->load(['user', 'company']));
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $repair = Repair::findOrFail($id);

        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($repair->company_id))) {
            $repair->delete();
            return response()->json(['message' => 'Repair deleted successfully']);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }
}

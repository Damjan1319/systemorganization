<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PhoneCall;
use Illuminate\Http\Request;

class PhoneCallController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $query = PhoneCall::with(['company', 'creator']);

        if ($user->isSuperAdmin()) {
            // Super admin sees all
        } elseif ($user->isAdmin()) {
            $companyIds = $user->managedCompanies->pluck('id')->toArray();
            if (empty($companyIds)) {
                // Admin nema dodeljene kompanije, vrati prazan niz
                return response()->json([]);
            }
            $query->whereIn('company_id', $companyIds);
        } else {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Filter by company if provided
        if ($request->has('company_id') && $request->company_id) {
            $query->where('company_id', $request->company_id);
        }

        return response()->json($query->orderBy('call_date', 'desc')->get());
    }

    public function store(Request $request)
    {
        if (!$request->user()->isAdmin() && !$request->user()->isSuperAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'company_id' => 'required|exists:companies,id',
            'phone_number' => 'required|string|max:50',
            'caller_name' => 'required|string|max:255',
            'call_date' => 'required|date',
            'description' => 'required|string',
            'duration_seconds' => 'required|integer|min:0',
        ]);

        $user = $request->user();

        // Check if admin manages this company
        if ($user->isAdmin() && !$user->managedCompanies->contains($request->company_id)) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        // Čuvamo vreme kao što je uneto, bez timezone konverzije
        $callDate = $request->call_date;
        // Ako je u formatu "YYYY-MM-DD HH:mm:ss", konvertujemo u Carbon
        if (is_string($callDate) && strpos($callDate, ' ') !== false) {
            $callDate = \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $callDate);
        }

        $phoneCall = PhoneCall::create([
            'company_id' => $request->company_id,
            'created_by' => $user->id,
            'phone_number' => $request->phone_number,
            'caller_name' => $request->caller_name,
            'call_date' => $callDate,
            'description' => $request->description,
            'duration_seconds' => $request->duration_seconds,
        ]);

        return response()->json($phoneCall->load(['company', 'creator']), 201);
    }

    public function show(Request $request, $id)
    {
        $user = $request->user();
        $phoneCall = PhoneCall::with(['company', 'creator'])->findOrFail($id);

        if ($user->isSuperAdmin()) {
            return response()->json($phoneCall);
        } elseif ($user->isAdmin()) {
            if (!$user->managedCompanies->contains($phoneCall->company_id)) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }
            return response()->json($phoneCall);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();
        $phoneCall = PhoneCall::findOrFail($id);

        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($phoneCall->company_id))) {
            $request->validate([
                'phone_number' => 'sometimes|string|max:50',
                'caller_name' => 'sometimes|string|max:255',
                'call_date' => 'sometimes|date',
                'description' => 'sometimes|string',
                'duration_seconds' => 'sometimes|integer|min:0',
            ]);

            $updateData = $request->only([
                'phone_number', 'caller_name', 'description', 'duration_seconds'
            ]);
            
            // Ako se ažurira call_date, obradi ga bez timezone konverzije
            if ($request->has('call_date')) {
                $callDate = $request->call_date;
                if (is_string($callDate) && strpos($callDate, ' ') !== false) {
                    $callDate = \Carbon\Carbon::createFromFormat('Y-m-d H:i:s', $callDate);
                }
                $updateData['call_date'] = $callDate;
            }
            
            $phoneCall->update($updateData);

            return response()->json($phoneCall->load(['company', 'creator']));
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $phoneCall = PhoneCall::findOrFail($id);

        if ($user->isSuperAdmin() || ($user->isAdmin() && $user->managedCompanies->contains($phoneCall->company_id))) {
            $phoneCall->delete();
            return response()->json(['message' => 'Phone call deleted successfully']);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }
}

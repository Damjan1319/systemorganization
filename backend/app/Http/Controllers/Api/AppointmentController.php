<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Carbon\Carbon;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        // Automatski obriši prošle obaveze
        Appointment::where('appointment_date', '<', now())->delete();

        $query = Appointment::with(['creator', 'company']);

        if ($user->isAdmin() || $user->isSuperAdmin()) {
            // Admin vidi sve obaveze
        } elseif ($user->isUser() && $user->company_id) {
            // Korisnik vidi samo obaveze vezane za svoju kompaniju
            $query->where('company_id', $user->company_id);
        } else {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $query->orderBy('appointment_date', 'asc');

        // Filter po mesecu/godini ako je prosleđen
        if ($request->has('year') && $request->has('month')) {
            $query->whereYear('appointment_date', $request->year)
                  ->whereMonth('appointment_date', $request->month);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isSuperAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'appointment_date' => 'required|date',
            'color' => 'nullable|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'company_id' => 'nullable|exists:companies,id',
            'custom_company' => 'nullable|string|max:255',
        ]);

        // Proveri da li admin upravlja kompanijom (ako je izabrana)
        if ($request->has('company_id') && $request->company_id) {
            if ($user->isAdmin() && !$user->managedCompanies->contains($request->company_id)) {
                return response()->json(['message' => 'Unauthorized - you do not manage this company'], 403);
            }
        }

        // Konvertuj datetime u lokalno vreme bez timezone konverzije
        $appointmentDate = $request->appointment_date;
        if (is_string($appointmentDate) && strpos($appointmentDate, ' ') !== false) {
            $appointmentDate = Carbon::createFromFormat('Y-m-d H:i:s', $appointmentDate);
        }

        $appointment = Appointment::create([
            'created_by' => $user->id,
            'company_id' => $request->company_id ?? null,
            'custom_company' => $request->custom_company ?? null,
            'title' => $request->title,
            'description' => $request->description,
            'appointment_date' => $appointmentDate,
            'color' => $request->color ?? '#3498db',
        ]);

        return response()->json($appointment->load('creator'), 201);
    }

    public function show(Request $request, $id)
    {
        $user = $request->user();
        $appointment = Appointment::with(['creator', 'company'])->findOrFail($id);

        if ($user->isAdmin() || $user->isSuperAdmin()) {
            return response()->json($appointment);
        } elseif ($user->isUser() && $user->company_id && $appointment->company_id == $user->company_id) {
            // Korisnik može da vidi obavezu ako je vezana za njegovu kompaniju
            return response()->json($appointment);
        }

        return response()->json(['message' => 'Unauthorized'], 403);
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isSuperAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $appointment = Appointment::findOrFail($id);

        $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'appointment_date' => 'sometimes|date',
            'color' => 'nullable|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'company_id' => 'nullable|exists:companies,id',
            'custom_company' => 'nullable|string|max:255',
        ]);

        // Proveri da li admin upravlja kompanijom (ako je izabrana)
        if ($request->has('company_id') && $request->company_id) {
            if ($user->isAdmin() && !$user->managedCompanies->contains($request->company_id)) {
                return response()->json(['message' => 'Unauthorized - you do not manage this company'], 403);
            }
        }

        $updateData = $request->only(['title', 'description', 'color', 'company_id', 'custom_company']);

        // Ako se ažurira appointment_date, obradi ga bez timezone konverzije
        if ($request->has('appointment_date')) {
            $appointmentDate = $request->appointment_date;
            if (is_string($appointmentDate) && strpos($appointmentDate, ' ') !== false) {
                $appointmentDate = Carbon::createFromFormat('Y-m-d H:i:s', $appointmentDate);
            }
            $updateData['appointment_date'] = $appointmentDate;
        }

        $appointment->update($updateData);

        return response()->json($appointment->load('creator'));
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isSuperAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $appointment = Appointment::findOrFail($id);
        $appointment->delete();

        return response()->json(['message' => 'Appointment deleted successfully']);
    }
}

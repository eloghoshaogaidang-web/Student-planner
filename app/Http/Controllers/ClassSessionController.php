<?php

namespace App\Http\Controllers;

use App\Models\ClassSession;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ClassSessionController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validatedData($request);

        $request->user()->classSessions()->create($data);

        return to_route('dashboard');
    }

    public function update(Request $request, ClassSession $classSession): RedirectResponse
    {
        if ($classSession->user_id !== $request->user()->id) {
            abort(404);
        }

        $classSession->update($this->validatedData($request));

        return to_route('dashboard');
    }

    /** @return array{subject: string, day_of_week: int, starts_at: string, ends_at: string, location: string|null} */
    private function validatedData(Request $request): array
    {
        return $request->validate([
            'subject' => ['required', 'string', 'max:100'],
            'day_of_week' => ['required', 'integer', 'between:1,7'],
            'starts_at' => ['required', 'date_format:H:i'],
            'ends_at' => ['required', 'date_format:H:i', 'after:starts_at'],
            'location' => ['nullable', 'string', 'max:120'],
        ]);
    }

    public function destroy(Request $request, ClassSession $classSession): RedirectResponse
    {
        if ($classSession->user_id !== $request->user()->id) {
            abort(404);
        }

        $classSession->delete();

        return to_route('dashboard');
    }
}

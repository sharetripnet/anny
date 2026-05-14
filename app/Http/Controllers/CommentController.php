<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CommentController extends Controller
{
    private const EMPLOYEES = [
        'Saquib Reza', 'Zahangir Ahmed', 'Kausar Ahmed', 'Tahfiz Rahman',
        'Monzoor Haque', 'Sarwar Abdullah', 'Abdullah Al Mamun', 'Mamunur Rashid',
        'Jashim Uddin', 'Nasir Wahid', 'Enayet Hossain', 'Shahabuddin Ahmed',
        'Robin', 'Deboshree', 'Mehedee Hasan', 'Aman Ullah',
        'Asif Sabir Shuvo', 'Sohanur Rahman Joy', 'Shimul', 'Niloy',
        'Onjon', 'Arafat', 'Happy', 'Momen', 'Daud',
    ];

    public function index(Request $request): JsonResponse
    {
        $query = Comment::query()->latest();

        if ($request->filled('employee') && in_array($request->employee, self::EMPLOYEES)) {
            $query->where('tagged_employee', $request->employee);
        }

        return response()->json([
            'comments' => $query->get(),
            'employees' => self::EMPLOYEES,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'content' => 'required|string|min:3|max:2000',
            'tagged_employee' => 'nullable|string|in:' . implode(',', self::EMPLOYEES),
        ]);

        $comment = Comment::create($validated);

        return response()->json($comment, 201);
    }
}

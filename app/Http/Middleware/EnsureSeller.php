<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class EnsureSeller
{
    public function handle(Request $request, Closure $next)
    {
        if (Auth::check() && Auth::user()->isSeller()) {
            return $next($request);
        }

        abort(403, 'Only sellers can access this resource.');
    }
}

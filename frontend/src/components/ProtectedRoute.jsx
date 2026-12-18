import React from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * Renders children only when a Supabase user session is active;
 * otherwise renders the fallback (e.g. a login page).
 */
export default function ProtectedRoute({ children, fallback = null }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
        <span className="text-sm font-medium">Checking session...</span>
      </div>
    );
  }

  if (!user) {
    return fallback;
  }

  return children;
}

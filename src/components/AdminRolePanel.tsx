/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Shield, Search, RefreshCw, AlertCircle, CheckCircle2, UserCheck, Users } from 'lucide-react';
import { getSupabaseAccessToken, type UserRole } from '../lib/supabase';

interface AdminDirectoryUser {
  id: string;
  email: string;
  display_name: string;
  student_handle: string;
  display_handle: string;
  role: UserRole;
  course: string;
  ca_level: string;
  course_preference: string;
  study_status: string;
  created_at: string;
  last_active_at: string;
}

interface AdminRolePanelProps {
  currentUserId: string;
}

export default function AdminRolePanel({ currentUserId }: AdminRolePanelProps) {
  const [users, setUsers] = useState<AdminDirectoryUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getSupabaseAccessToken();
      if (!token) {
        setError('Active authenticated session required.');
        setUsers([]);
        return;
      }
      const res = await fetch('/api/admin/users', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Could not load user directory.');
      }
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load user directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (targetUser: AdminDirectoryUser, nextRole: UserRole) => {
    setUpdatingId(targetUser.id);
    setError(null);
    setFeedback(null);
    try {
      const token = await getSupabaseAccessToken();
      if (!token) throw new Error('Session expired. Please sign in again.');

      const res = await fetch(`/api/admin/users/${encodeURIComponent(targetUser.id)}/role`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update user role.');
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: nextRole } : u))
      );
      setFeedback(
        `Updated ${targetUser.display_name || targetUser.email} to ${nextRole === 'admin' ? 'Admin' : 'Student'}.`
      );
      setTimeout(() => setFeedback(null), 3500);
    } catch (err: any) {
      setError(err?.message || 'Could not update role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.email || '').toLowerCase().includes(q) ||
      (u.display_name || '').toLowerCase().includes(q) ||
      (u.student_handle || '').toLowerCase().includes(q) ||
      (u.role || '').toLowerCase().includes(q) ||
      (u.ca_level || '').toLowerCase().includes(q)
    );
  });

  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="bg-cav-card/50 border border-cav-border rounded-xl p-5 sm:p-6 space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cav-border pb-3">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-cav-accent shrink-0" />
          <h3 className="text-xs font-extrabold uppercase text-slate-200 font-mono tracking-widest">
            Admin Role Management
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 tabular-nums">
          <span>
            <strong className="text-slate-200">{users.length}</strong> Users
          </span>
          <span>·</span>
          <span>
            <strong className="text-amber-400">{adminCount}</strong> Admins
          </span>
          <button
            type="button"
            onClick={() => void loadUsers()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-cav-border bg-cav-card2 hover:border-cav-accent/50 text-slate-200 text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Live Search */}
      <div className="relative">
        <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, @handle, email, or role..."
          className="w-full h-9 pl-9 pr-3 bg-slate-950 border border-slate-800 focus:border-cav-accent rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none transition-colors"
        />
      </div>

      {feedback && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-semibold">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs font-semibold">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* High-density Single-Elevation Directory Table */}
      <div className="border border-cav-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-cav-border bg-slate-950/60 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3 font-bold">Account</th>
                <th className="py-2.5 px-3 font-bold">Track</th>
                <th className="py-2.5 px-3 font-bold">Role</th>
                <th className="py-2.5 px-3 font-bold text-right">Joined</th>
                <th className="py-2.5 px-3 font-bold text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cav-border/70 text-xs">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="h-11 animate-pulse">
                    <td className="py-2.5 px-3">
                      <div className="h-3.5 w-36 bg-slate-800 rounded" />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="h-3.5 w-16 bg-slate-800 rounded" />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="h-3.5 w-14 bg-slate-800 rounded" />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="h-3.5 w-20 bg-slate-800 rounded ml-auto" />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="h-7 w-24 bg-slate-800 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-5 w-5 text-slate-500" />
                      <span className="text-xs font-medium">
                        {searchQuery.trim()
                          ? 'No matching accounts found for that filter.'
                          : 'No registered accounts yet.'}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = u.id === currentUserId;
                  const isUpdating = updatingId === u.id;
                  const joinedDate = u.created_at
                    ? new Date(u.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '—';

                  return (
                    <tr
                      key={u.id}
                      className="h-11 hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-2 px-3 min-w-[190px]">
                        <div className="font-semibold text-slate-100 leading-tight truncate max-w-[220px]">
                          {u.display_name || 'Student'}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] font-mono text-amber-400">(You)</span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 truncate max-w-[220px]">
                          {u.display_handle || u.student_handle ? `@${u.display_handle || u.student_handle} · ` : ''}
                          {u.email || '—'}
                        </div>
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                        {u.ca_level ? u.ca_level.replace('_', ' ').toUpperCase() : '—'}
                      </td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold uppercase tracking-wider ${
                            u.role === 'admin' ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          <UserCheck className="h-3 w-3 shrink-0" />
                          <span>{u.role === 'admin' ? 'Admin' : 'Student'}</span>
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                        {joinedDate}
                      </td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        {u.role === 'admin' ? (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => void handleRoleChange(u, 'student')}
                            className="h-7 px-2.5 rounded-md border border-slate-700 hover:border-rose-500/50 bg-slate-900 hover:bg-rose-500/10 text-slate-300 hover:text-rose-300 text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
                          >
                            {isUpdating ? 'Saving...' : 'Set Student'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => void handleRoleChange(u, 'admin')}
                            className="h-7 px-2.5 rounded-md border border-amber-500/40 hover:border-amber-400 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-50"
                          >
                            {isUpdating ? 'Saving...' : 'Make Admin'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

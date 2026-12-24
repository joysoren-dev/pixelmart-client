"use client";

import { useEffect, useState } from "react";
import { Ban, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { TableSkeleton } from "@/components/shared/Skeletons";
import EmptyState from "@/components/shared/EmptyState";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

interface AdminUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: "buyer" | "seller" | "admin";
  status: "active" | "blocked";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<AdminUser | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ data?: AdminUser[]; users?: AdminUser[] } | AdminUser[]>(
      "/api/admin/users",
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.data || res?.users || [];
        setUsers(
          list.map((u) => ({
            ...u,
            _id: u._id || u.id || "",
            role: u.role || "buyer",
            status: u.status || "active",
          })),
        );
      })
      .catch(() => active && setUsers([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function handleRoleChange(userId: string, role: AdminUser["role"]) {
    toast.loading("Updating role...", { id: `role-${userId}` });
    try {
      await apiFetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role } : u)),
      );
      toast.success("User role updated.", { id: `role-${userId}` });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update role.",
        {
          id: `role-${userId}`,
        },
      );
    }
  }

  async function handleToggleStatus() {
    if (!target || busy) return;
    const nextStatus = target.status === "blocked" ? "active" : "blocked";
    setBusy(true);
    toast.loading(
      nextStatus === "blocked" ? "Blocking user..." : "Unblocking user...",
      { id: `status-${target._id}` },
    );
    try {
      await apiFetch(`/api/admin/users/${target._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === target._id ? { ...u, status: nextStatus } : u,
        ),
      );
      toast.success(
        nextStatus === "blocked" ? "User blocked." : "User unblocked.",
        { id: `status-${target._id}` },
      );
      setTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update status.",
        { id: `status-${target._id}` },
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <TableSkeleton rows={5} cols={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Users</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Manage roles and account access across buyers, sellers, and admins.
        </p>
      </div>

      {users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Registered accounts will appear here once loaded from the database."
        />
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--bg-tint)] text-[var(--text-muted)] text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {users.map((u) => {
                  const isBlocked = u.status === "blocked";
                  return (
                    <tr key={u._id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{u.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {u.email}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(
                              u._id,
                              e.target.value as AdminUser["role"],
                            )
                          }
                          className="h-9 px-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                        >
                          <option value="buyer">buyer</option>
                          <option value="seller">seller</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 capitalize">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            isBlocked
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setTarget(u)}
                          aria-pressed={isBlocked}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-tint)] text-xs font-medium cursor-pointer transition"
                        >
                          {isBlocked ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              Unblock User
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5 text-rose-500" />
                              Block User
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={
          target?.status === "blocked"
            ? "Unblock this user?"
            : "Block this user?"
        }
        description={
          target
            ? `${target.name} (${target.email}) will immediately lose or regain API access.`
            : ""
        }
        confirmLabel={
          target?.status === "blocked" ? "Unblock User" : "Block User"
        }
        loading={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleToggleStatus}
      />
    </div>
  );
}

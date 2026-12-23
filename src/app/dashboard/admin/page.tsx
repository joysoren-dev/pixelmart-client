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
  status?: "active" | "blocked";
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
        setUsers(list);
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
        prev.map((u) => ((u._id || u.id) === userId ? { ...u, role } : u)),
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

  async function handleConfirmStatus() {
    if (!target) return;
    const userId = target._id || target.id;
    if (!userId) return;

    const currentStatus = target.status || "active";
    const nextStatus = currentStatus === "blocked" ? "active" : "blocked";

    setBusy(true);
    toast.loading(
      nextStatus === "blocked" ? "Blocking user..." : "Activating user...",
      { id: `status-${userId}` },
    );
    try {
      await apiFetch(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setUsers((prev) =>
        prev.map((u) =>
          (u._id || u.id) === userId ? { ...u, status: nextStatus } : u,
        ),
      );
      toast.success(
        nextStatus === "blocked" ? "User blocked." : "User activated.",
        { id: `status-${userId}` },
      );
      setTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update status.",
        {
          id: `status-${userId}`,
        },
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
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] text-xs uppercase text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {users.map((u) => {
                const userId = u._id || u.id || u.email;
                const currentStatus = u.status || "active";
                const isBlocked = currentStatus === "blocked";

                return (
                  <tr key={userId}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[var(--text-primary)]">
                        {u.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        {u.email}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={u.role || "buyer"}
                        onChange={(e) =>
                          handleRoleChange(
                            userId,
                            e.target.value as AdminUser["role"],
                          )
                        }
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs capitalize text-[var(--text-primary)]"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 capitalize">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isBlocked
                            ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                            : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {currentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setTarget(u)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                          isBlocked
                            ? "border border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10"
                            : "border border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
                        }`}
                      >
                        {isBlocked ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Unblock
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5" />
                            Block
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
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={
          (target?.status || "active") === "blocked"
            ? "Unblock user?"
            : "Block user?"
        }
        description={
          target
            ? `${target.name} (${target.email}) will immediately lose or regain API access.`
            : ""
        }
        confirmLabel={
          (target?.status || "active") === "blocked" ? "Unblock" : "Block"
        }
        loading={busy}
        onCancel={() => setTarget(null)}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
}

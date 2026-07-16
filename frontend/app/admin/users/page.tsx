"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getApiMessage } from "../../lib/api";
import type { User, UserRole } from "../../types";
import { requireAdmin } from "../lib";

const roles: UserRole[] = ["customer", "manager", "rider", "admin"];

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!(await requireAdmin(router))) return;
    setUsers((await api.get<User[]>("/admin/users")).data);
  }, [router]);
  useEffect(() => { const id = setTimeout(() => void load(), 0); return () => clearTimeout(id); }, [load]);

  const visible = useMemo(() => users.filter((user) => (filter === "all" || user.role === filter) && `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())), [users, filter, search]);
  const act = async (id: number, request: () => Promise<unknown>) => { try { setBusy(id); await request(); await load(); } catch (error) { alert(getApiMessage(error, "Admin action failed")); } finally { setBusy(null); } };

  return <main className="min-h-screen px-5 py-10"><div className="mx-auto max-w-7xl">
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="font-bold uppercase text-teal-700">Access control</p><h1 className="text-4xl font-black">User management</h1></div><Link href="/admin/dashboard" className="rounded-lg border bg-white px-5 py-3 font-bold">Dashboard</Link></header>
    <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_220px]"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="rounded-lg border bg-white px-4 py-3"/><select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border bg-white px-4 py-3"><option value="all">All account types</option>{roles.map((role) => <option key={role} value={role} className="capitalize">{role}</option>)}</select></div>
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm"><table className="w-full min-w-[900px] text-left"><thead className="bg-gray-900 text-white"><tr>{["User", "Contact", "Role", "Status", "Actions"].map((h) => <th key={h} className="px-5 py-4">{h}</th>)}</tr></thead><tbody>{visible.map((user) => <tr key={user.id} className="border-b border-gray-100"><td className="px-5 py-4"><strong>{user.name}</strong><p className="text-sm text-gray-500">ID #{user.id}</p></td><td className="px-5 py-4"><p>{user.email}</p><p className="text-sm text-gray-500">{user.phone}</p></td><td className="px-5 py-4"><select value={user.role} disabled={busy === user.id} onChange={(e) => void act(user.id, () => api.patch(`/admin/user/role/${user.id}`, { role: e.target.value }))} className="rounded-md border px-3 py-2">{roles.map((role) => <option key={role} value={role}>{role}</option>)}</select></td><td className="px-5 py-4"><span className={`rounded-full px-3 py-1 text-sm font-bold ${user.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>{user.isActive ? "Active" : "Disabled"}</span></td><td className="px-5 py-4"><div className="flex gap-2"><button disabled={busy === user.id} onClick={() => void act(user.id, () => api.patch(`/admin/user/status/${user.id}`, { isActive: !user.isActive }))} className="rounded-md bg-amber-100 px-3 py-2 font-bold text-amber-900">{user.isActive ? "Disable" : "Activate"}</button><button disabled={busy === user.id} onClick={() => confirm(`Delete ${user.name}?`) && void act(user.id, () => api.delete(`/admin/user/${user.id}`))} className="rounded-md bg-red-600 px-3 py-2 font-bold text-white">Delete</button></div></td></tr>)}</tbody></table>{!visible.length && <p className="p-10 text-center text-gray-500">No users match this view.</p>}</div>
  </div></main>;
}

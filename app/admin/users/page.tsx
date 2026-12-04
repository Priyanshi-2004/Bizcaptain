import { createServiceClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { Users } from "lucide-react";

export default async function AdminUsersPage() {
  const supabase = createServiceClient();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email, created_at")
    .order("created_at", { ascending: false })
    .limit(100) as { data: { id: string; full_name: string | null; email: string | null; created_at: string }[] | null };

  const list = profiles ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-sm text-white/50 mt-0.5">{list.length} registered user{list.length !== 1 ? "s" : ""}</p>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-white/40">
            <Users className="h-10 w-10 mb-3" />
            <p className="text-sm">No users yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Email</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-white/40">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {list.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5">
                    <td className="px-4 py-3 font-medium">{u.full_name ?? "—"}</td>
                    <td className="px-4 py-3 text-white/60">{u.email ?? "—"}</td>
                    <td className="px-4 py-3 text-white/40 text-xs">{formatDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

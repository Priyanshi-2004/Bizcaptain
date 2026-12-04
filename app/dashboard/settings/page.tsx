import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireBusinessContext } from "@/lib/get-business-context";
import { SettingsForm } from "@/components/dashboard/settings-form";
export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { business } = await requireBusinessContext();
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">Settings</h1></div>
      <SettingsForm user={{ email: user.email ?? "", fullName: user.user_metadata?.full_name ?? "" }} business={business} />
    </div>
  );
}

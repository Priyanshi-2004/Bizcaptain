import { redirect } from "next/navigation";
import { requireBusinessContext } from "@/lib/get-business-context";
import { can } from "@/lib/permissions";
import { ProfileForm } from "@/components/dashboard/profile-form";
export default async function ProfilePage() {
  const { business, role } = await requireBusinessContext();
  if (!can(role, "business:update")) redirect("/dashboard");
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-text-dark">Business profile</h1><p className="text-sm text-muted-foreground mt-0.5">Update your public business information</p></div>
      <ProfileForm business={business} />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Loader2, Save, LogOut, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { getPublicStoreUrl } from "@/lib/utils";

interface Props {
  user: { email: string; fullName: string };
  business: { id: string; name: string; slug: string };
}

export function SettingsForm({ user, business }: Props) {
  const [fullName, setFullName] = useState(user.fullName);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async () => {
    setSavingProfile(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else toast({ title: "Profile updated" });
    setSavingProfile(false);
  };

  const changePassword = async () => {
    if (!newPassword || newPassword.length < 8) {
      toast({ title: "Password must be at least 8 characters", variant: "destructive" });
      return;
    }
    setSavingPassword(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast({ title: "Password change failed", description: error.message, variant: "destructive" });
    else { toast({ title: "Password changed" }); setCurrentPassword(""); setNewPassword(""); }
    setSavingPassword(false);
  };

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div className="space-y-6">
      {/* Store URL */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Your store URL</CardTitle>
          <CardDescription>Share this link with customers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
            <p className="text-sm text-primary-blue font-medium flex-1 break-all">{getPublicStoreUrl(business.slug)}</p>
            <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(getPublicStoreUrl(business.slug)); toast({ title: "Copied!" }); }}>
              Copy
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Profile */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Account</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Full name</Label>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user.email} disabled className="bg-slate-50" />
            <p className="text-xs text-muted-foreground">Email cannot be changed here</p>
          </div>
          <Button onClick={saveProfile} disabled={savingProfile}>
            {savingProfile ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Save
          </Button>
        </CardContent>
      </Card>

      {/* Password */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Change password</CardTitle>
          <CardDescription>Set a new password for your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>New password</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 8 characters" />
          </div>
          <Button onClick={changePassword} disabled={savingPassword || !newPassword}>
            {savingPassword ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Change password
          </Button>
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border border-red-100 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base text-red-600">Account actions</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" /> Sign out of all devices
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

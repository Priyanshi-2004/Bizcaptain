"use client";

import { useState } from "react";
import { MoreHorizontal, Shield, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { ASSIGNABLE_ROLES, ROLE_LABELS } from "@/lib/permissions";
import type { MemberRole } from "@/types/database";

interface Props {
  memberId: string;
  memberName: string;
  currentMemberRole: MemberRole;
  callerRole: MemberRole;
  isPending?: boolean;
}

export function MemberActions({ memberId, memberName, currentMemberRole, callerRole, isPending }: Props) {
  const [roleDialog, setRoleDialog] = useState(false);
  const [removeDialog, setRemoveDialog] = useState(false);
  const [newRole, setNewRole] = useState<MemberRole>(currentMemberRole);
  const [loading, setLoading] = useState(false);

  const changeRole = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("business_members").update({ role: newRole }).eq("id", memberId);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else { toast({ title: "Role updated" }); setRoleDialog(false); window.location.reload(); }
    setLoading(false);
  };

  const removeMember = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("business_members").delete().eq("id", memberId);
    if (error) toast({ title: "Remove failed", description: error.message, variant: "destructive" });
    else { toast({ title: isPending ? "Invitation cancelled" : "Member removed" }); setRemoveDialog(false); window.location.reload(); }
    setLoading(false);
  };

  // Only owner/admin can change roles; only owner/admin can remove
  const canChangeRole = callerRole === "owner" || callerRole === "admin";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canChangeRole && !isPending && (
            <DropdownMenuItem onClick={() => setRoleDialog(true)}>
              <Shield className="h-3.5 w-3.5 mr-2" />Change role
            </DropdownMenuItem>
          )}
          {canChangeRole && !isPending && <DropdownMenuSeparator />}
          <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setRemoveDialog(true)}>
            <Trash2 className="h-3.5 w-3.5 mr-2" />{isPending ? "Cancel invitation" : "Remove member"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Change role dialog */}
      <Dialog open={roleDialog} onOpenChange={setRoleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change role for {memberName}</DialogTitle>
            <DialogDescription>Select a new role. This takes effect immediately.</DialogDescription>
          </DialogHeader>
          <Select value={newRole} onValueChange={(v) => setNewRole(v as MemberRole)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {ASSIGNABLE_ROLES.map((r) => (
                <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialog(false)}>Cancel</Button>
            <Button onClick={changeRole} disabled={loading || newRole === currentMemberRole}>
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove dialog */}
      <Dialog open={removeDialog} onOpenChange={setRemoveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isPending ? "Cancel invitation?" : "Remove member?"}</DialogTitle>
            <DialogDescription>
              {isPending
                ? `Cancel the invitation for ${memberName}?`
                : `Remove ${memberName} from this business? They will lose access immediately.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveDialog(false)}>Cancel</Button>
            <Button variant="destructive" onClick={removeMember} disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isPending ? "Cancel invite" : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

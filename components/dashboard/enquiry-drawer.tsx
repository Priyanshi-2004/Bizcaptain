"use client";

import { useState } from "react";
import { MessageSquare, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EnquiryStatusBadge } from "./enquiry-status-badge";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/utils";
import type { Enquiry } from "@/types/database";

const STATUSES: Enquiry["status"][] = ["new","contacted","follow_up","converted","closed"];

export function EnquiryDrawer({ enquiry, canUpdate = true, canAddNote = true }: { enquiry: Enquiry; canUpdate?: boolean; canAddNote?: boolean }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Enquiry["status"]>(enquiry.status);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);

  const saveStatus = async (newStatus: Enquiry["status"]) => {
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.from("enquiries").update({ status: newStatus }).eq("id", enquiry.id);
    if (error) { toast({ title: "Update failed", description: error.message, variant: "destructive" }); }
    else { setStatus(newStatus); toast({ title: "Status updated" }); }
    setSaving(false);
  };

  const sendNote = async () => {
    if (!note.trim()) return;
    setSending(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("enquiry_notes").insert({
      enquiry_id: enquiry.id,
      business_id: enquiry.business_id,
      author_id: user!.id,
      content: note.trim(),
    });
    if (error) { toast({ title: "Failed to add note", description: error.message, variant: "destructive" }); }
    else { setNote(""); toast({ title: "Note added" }); }
    setSending(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm"><MessageSquare className="h-3.5 w-3.5 mr-1" />View</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Enquiry from {enquiry.customer_name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Customer info */}
          <div className="bg-slate-50 rounded-lg p-3 text-sm space-y-1">
            {enquiry.customer_phone && <p><span className="text-muted-foreground">Phone:</span> {enquiry.customer_phone}</p>}
            {enquiry.customer_email && <p><span className="text-muted-foreground">Email:</span> {enquiry.customer_email}</p>}
            {enquiry.product_name && <p><span className="text-muted-foreground">Product:</span> {enquiry.product_name}</p>}
            <p><span className="text-muted-foreground">Received:</span> {formatDate(enquiry.created_at)}</p>
          </div>

          {/* Message */}
          {enquiry.message && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">Message</p>
              <p className="text-sm bg-blue-50 rounded-lg p-3 text-slate-700">{enquiry.message}</p>
            </div>
          )}

          {/* Status */}
          {canUpdate && (
          <div className="flex items-center gap-3">
            <p className="text-sm font-medium shrink-0">Status</p>
            <Select value={status} onValueChange={(v) => saveStatus(v as Enquiry["status"])}>
              <SelectTrigger className="h-8 text-sm flex-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (<SelectItem key={s} value={s}><EnquiryStatusBadge status={s} /></SelectItem>))}
              </SelectContent>
            </Select>
            {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          </div>
          )}

          {/* Add note */}
          {canAddNote && (
          <div>
            <p className="text-sm font-medium mb-2">Add a note</p>
            <div className="flex gap-2">
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a follow-up note…" rows={2} className="text-sm" />
              <Button size="sm" onClick={sendNote} disabled={sending || !note.trim()} className="shrink-0">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

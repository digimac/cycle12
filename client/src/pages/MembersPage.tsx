import { useQuery, useMutation } from "@tanstack/react-query";
import type { Member, Role } from "@shared/schema";
import { USER_ROLES, USER_ROLE_LABELS, USER_ROLE_TIER, type UserRole } from "@shared/schema";
import { Plus, UserCheck, UserX, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";

const ORG_ID = 1;

// Tier → badge style
const TIER_STYLES: Record<string, string> = {
  executive:  "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300 border border-violet-200 dark:border-violet-800",
  board:      "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800",
  committee:  "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300 border border-sky-200 dark:border-sky-800",
  general:    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700",
};

// Avatar background by tier
const AVATAR_STYLES: Record<string, string> = {
  executive: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  board:     "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  committee: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  general:   "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

function UserRoleBadge({ userRole }: { userRole: string }) {
  const tier = USER_ROLE_TIER[userRole as UserRole] ?? "general";
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${TIER_STYLES[tier] || TIER_STYLES.general}`}>
      {USER_ROLE_LABELS[userRole as UserRole] ?? userRole}
    </span>
  );
}

export default function MembersPage() {
  const { data: members = [] } = useQuery<Member[]>({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
  const { data: roles = [] } = useQuery<Role[]>({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", userRole: "general_member" as UserRole });

  const addMember = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orgs/${ORG_ID}/members`, {
      ...form,
      orgId: ORG_ID,
      status: "active",
      avatarInitials: form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
      setOpen(false);
      setForm({ name: "", email: "", userRole: "general_member" });
      toast({ title: "Member added" });
    },
  });

  const deactivateMember = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/members/${id}`, { status: "inactive" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
      toast({ title: "Member deactivated" });
    },
  });

  const active = members.filter(m => m.status === "active");
  const inactive = members.filter(m => m.status !== "active");

  return (
    <div className="p-6 max-w-3xl" data-testid="page-members">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground" style={{fontFamily: 'var(--font-display)'}}>Members</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{active.length} active · {inactive.length} inactive</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center gap-1.5 h-8 text-xs">
              <Plus size={13} /> Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="name" className="text-xs">Full Name</Label>
                <Input id="name" className="mt-1 h-8 text-sm" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Jane Smith" />
              </div>
              <div>
                <Label htmlFor="email" className="text-xs">Email</Label>
                <Input id="email" type="email" className="mt-1 h-8 text-sm" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="jane@example.com" />
              </div>
              <div>
                <Label htmlFor="role" className="text-xs">Role</Label>
                <Select value={form.userRole} onValueChange={v => setForm(f => ({ ...f, userRole: v as UserRole }))}>
                  <SelectTrigger className="mt-1 h-8 text-sm" id="role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {USER_ROLES.map(r => (
                      <SelectItem key={r} value={r} className="text-sm">
                        {USER_ROLE_LABELS[r]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => addMember.mutate()} disabled={!form.name || !form.email || addMember.isPending} className="w-full h-8 text-sm">
                Add Member
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Active members */}
      <div className="mb-6">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-1.5">
          <UserCheck size={12} /> Active ({active.length})
        </h2>
        <div className="space-y-2">
          {active.map(member => {
            const tier = USER_ROLE_TIER[member.userRole as UserRole] ?? "general";
            const heldRoles = roles.filter(r => r.currentMemberId === member.id);
            return (
              <Card key={member.id} data-testid={`member-card-${member.id}`}>
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${AVATAR_STYLES[tier] || AVATAR_STYLES.general}`}>
                      {member.avatarInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-foreground">{member.name}</p>
                        <UserRoleBadge userRole={member.userRole || "general_member"} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{member.email}</p>
                      {heldRoles.length > 0 && (
                        <p className="text-xs text-primary/70 mt-0.5">
                          Holds: {heldRoles.map(r => r.title).join(", ")}
                        </p>
                      )}
                    </div>
                    <button
                      data-testid={`deactivate-${member.id}`}
                      onClick={() => deactivateMember.mutate(member.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                      title="Deactivate"
                    >
                      <UserX size={14} />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Inactive members */}
      {inactive.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <UserX size={12} /> Inactive ({inactive.length})
          </h2>
          <div className="space-y-2">
            {inactive.map(member => (
              <Card key={member.id} data-testid={`member-card-${member.id}`} className="opacity-60">
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0">
                      {member.avatarInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {members.length === 0 && (
        <div className="py-16 text-center text-muted-foreground">
          <Users size={36} className="mx-auto mb-3 opacity-30" />
          <h3 className="font-semibold text-foreground">No members yet</h3>
          <p className="text-sm mt-1">Add your first member to get started.</p>
        </div>
      )}
    </div>
  );
}

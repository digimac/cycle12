import { useQuery, useMutation } from "@tanstack/react-query";
import type { Handoff, Role, Member } from "@shared/schema";
import { ArrowLeftRight, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

const ORG_ID = 1;

export default function HandoffsPage() {
  const { data: handoffs = [] } = useQuery<Handoff[]>({ queryKey: [`/api/orgs/${ORG_ID}/handoffs`] });
  const { data: roles = [] } = useQuery<Role[]>({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
  const { data: members = [] } = useQuery<Member[]>({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
  const { toast } = useToast();

  const approveHandoff = useMutation({
    mutationFn: ({ id, side }: { id: number; side: "outgoing" | "incoming" }) =>
      apiRequest("PATCH", `/api/handoffs/${id}`, {
        [side === "outgoing" ? "outgoingApproved" : "incomingApproved"]: true
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/handoffs`] });
      toast({ title: "Approval recorded" });
    },
  });

  const completeHandoff = useMutation({
    mutationFn: (id: number) =>
      apiRequest("PATCH", `/api/handoffs/${id}`, {
        status: "completed",
        completedAt: new Date().toISOString().split("T")[0]
      }),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/handoffs`] });
      // Also update the role's currentMemberId
      const h = handoffs.find(h => h.id === id);
      if (h) {
        apiRequest("PATCH", `/api/roles/${h.roleId}`, { currentMemberId: h.incomingMemberId }).then(() => {
          queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
        });
      }
      toast({ title: "Handoff completed", description: "The role has been transferred." });
    },
  });

  const pending = handoffs.filter(h => h.status === "pending");
  const completed = handoffs.filter(h => h.status === "completed");

  const HandoffCard = ({ h }: { h: Handoff }) => {
    const role = roles.find(r => r.id === h.roleId);
    const outgoing = members.find(m => m.id === h.outgoingMemberId);
    const incoming = members.find(m => m.id === h.incomingMemberId);
    const bothApproved = h.outgoingApproved && h.incomingApproved;

    return (
      <Card data-testid={`handoff-card-${h.id}`} className={h.status === "completed" ? "opacity-70" : ""}>
        <CardContent className="pt-4 pb-4 px-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <p className="font-semibold text-sm text-foreground">{role?.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="w-4 h-4 rounded-full bg-muted text-muted-foreground text-[8px] font-bold flex items-center justify-center">
                    {outgoing?.avatarInitials || "?"}
                  </div>
                  <span>{outgoing?.name || "Unknown"}</span>
                </div>
                <ArrowLeftRight size={11} className="text-muted-foreground" />
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div className="w-4 h-4 rounded-full bg-primary/10 text-primary text-[8px] font-bold flex items-center justify-center">
                    {incoming?.avatarInitials || "?"}
                  </div>
                  <span>{incoming?.name || "Unknown"}</span>
                </div>
              </div>
            </div>
            <span className={`text-xs px-2 py-0.5 rounded font-medium shrink-0 ${
              h.status === "completed" ? "badge-completed" : "badge-pending"
            }`}>{h.status}</span>
          </div>

          {h.achievements && (
            <div className="text-xs mb-2">
              <p className="text-muted-foreground font-medium uppercase tracking-wide text-[10px] mb-0.5">Achievements</p>
              <p className="text-foreground/80">{h.achievements}</p>
            </div>
          )}
          {h.nextSteps && (
            <div className="text-xs mb-2">
              <p className="text-muted-foreground font-medium uppercase tracking-wide text-[10px] mb-0.5">Next Steps</p>
              <p className="text-primary/80 font-medium">{h.nextSteps}</p>
            </div>
          )}
          {h.notes && (
            <div className="text-xs mb-3">
              <p className="text-muted-foreground font-medium uppercase tracking-wide text-[10px] mb-0.5">Notes</p>
              <p className="text-foreground/70">{h.notes}</p>
            </div>
          )}

          {h.status === "pending" && (
            <div className="border-t border-border pt-3 mt-1 space-y-2">
              <p className="text-xs text-muted-foreground font-medium">2-party approval required</p>
              <div className="flex items-center gap-2">
                <button
                  data-testid={`approve-outgoing-${h.id}`}
                  onClick={() => approveHandoff.mutate({ id: h.id, side: "outgoing" })}
                  disabled={h.outgoingApproved || false}
                  className={`flex items-center gap-1 text-xs px-2 py-1 rounded border transition-colors ${
                    h.outgoingApproved
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800 cursor-not-allowed"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {h.outgoingApproved ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                  {outgoing?.name} {h.outgoingApproved ? "✓" : "(approve)"}
                </button>
                <button
                  data-testid={`approve-incoming-${h.id}`}
                  onClick={() => approveHandoff.mutate({ id: h.id, side: "incoming" })}
                  disabled={h.incomingApproved || false}
                  className={`flex items-center gap-1 text-xs px-2 py-1 rounded border transition-colors ${
                    h.incomingApproved
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800 cursor-not-allowed"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  {h.incomingApproved ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                  {incoming?.name} {h.incomingApproved ? "✓" : "(approve)"}
                </button>
              </div>
              {bothApproved && (
                <Button
                  size="sm"
                  data-testid={`complete-handoff-${h.id}`}
                  onClick={() => completeHandoff.mutate(h.id)}
                  disabled={completeHandoff.isPending}
                  className="w-full h-7 text-xs"
                >
                  Complete Transfer
                </Button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border text-xs text-muted-foreground">
            <span>Initiated {h.initiatedAt}</span>
            {h.completedAt && <span>Completed {h.completedAt}</span>}
            {h.departureReason && <span className="italic">"{h.departureReason}"</span>}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 max-w-4xl" data-testid="page-handoffs">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground" style={{fontFamily: 'var(--font-display)'}}>Handoffs</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Every transition requires 2-party approval. Momentum preserved.</p>
      </div>

      {pending.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <AlertCircle size={14} /> Pending Approval ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map(h => <HandoffCard key={h.id} h={h} />)}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Completed ({completed.length})
          </h2>
          <div className="space-y-3">
            {completed.map(h => <HandoffCard key={h.id} h={h} />)}
          </div>
        </div>
      )}

      {handoffs.length === 0 && (
        <div className="py-16 text-center text-muted-foreground">
          <ArrowLeftRight size={36} className="mx-auto mb-3 opacity-30" />
          <h3 className="font-semibold text-foreground">No handoffs yet</h3>
          <p className="text-sm mt-1 max-w-sm mx-auto">When a role changes hands, initiate a handoff from the role detail page. Both parties approve, the cycle continues.</p>
        </div>
      )}
    </div>
  );
}

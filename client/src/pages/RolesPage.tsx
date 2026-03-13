import { useQuery } from "@tanstack/react-query";
import type { Role, Member, Task } from "@shared/schema";
import { Link } from "wouter";
import { ArrowRight, Briefcase } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ORG_ID = 1;

function CycleArc({ pct, size = 44 }: { pct: number; size?: number }) {
  const r = 18;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 75 ? "#22c55e" : pct >= 40 ? "#6366f1" : "#f59e0b";
  return (
    <svg width={size} height={size} viewBox="0 0 44 44">
      <circle cx="22" cy="22" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="3.5" />
      <circle
        cx="22" cy="22" r={r} fill="none"
        stroke={color} strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        className="progress-arc"
      />
      <text x="22" y="26" textAnchor="middle" fill="currentColor" fontSize="9" fontWeight="700">{pct}%</text>
    </svg>
  );
}

export default function RolesPage() {
  const { data: roles = [] } = useQuery<Role[]>({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
  const { data: members = [] } = useQuery<Member[]>({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
  const { data: tasks = [] } = useQuery<Task[]>({ queryKey: [`/api/orgs/${ORG_ID}/tasks`] });

  const activeRoles = roles.filter(r => r.isActive);
  const archivedRoles = roles.filter(r => !r.isActive);

  return (
    <div className="p-6 max-w-4xl" data-testid="page-roles">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground" style={{fontFamily: 'var(--font-display)'}}>Roles</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{activeRoles.length} active roles · {archivedRoles.length} archived</p>
      </div>

      <div className="space-y-2">
        {activeRoles.map(role => {
          const holder = members.find(m => m.id === role.currentMemberId);
          const roleTasks = tasks.filter(t => t.roleId === role.id);
          const done = roleTasks.filter(t => t.status === "completed").length;
          const pct = role.completionRate || 0;

          return (
            <Link key={role.id} href={`/roles/${role.id}`} data-testid={`role-list-item-${role.id}`}>
              <Card className="hover:border-primary/40 transition-colors cursor-pointer">
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <CycleArc pct={pct} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">{role.title}</p>
                        {!role.currentMemberId && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-amber-600 border-amber-300">Vacant</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{role.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      {holder && (
                        <p className="text-xs font-medium text-foreground">{holder.name}</p>
                      )}
                      <p className="text-xs text-muted-foreground">{done}/{roleTasks.length} tasks</p>
                    </div>
                    <ArrowRight size={14} className="text-muted-foreground shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {archivedRoles.length > 0 && (
        <div className="mt-6">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Archived</h2>
          <div className="space-y-2 opacity-60">
            {archivedRoles.map(role => (
              <Link key={role.id} href={`/roles/${role.id}`}>
                <Card className="cursor-pointer">
                  <CardContent className="py-3 px-4">
                    <p className="text-sm font-medium text-muted-foreground">{role.title}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {roles.length === 0 && (
        <div className="py-16 text-center text-muted-foreground">
          <Briefcase size={36} className="mx-auto mb-3 opacity-30" />
          <h3 className="font-semibold text-foreground">No roles yet</h3>
          <p className="text-sm mt-1">Roles represent institutional positions that cycle through members over time.</p>
        </div>
      )}
    </div>
  );
}

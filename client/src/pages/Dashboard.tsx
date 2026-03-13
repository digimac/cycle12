import { useQuery } from "@tanstack/react-query";
import type { Organization, Role, Member, Task, Handoff } from "@shared/schema";
import { USER_ROLE_LABELS, USER_ROLE_TIER, type UserRole } from "@shared/schema";
import { Link } from "wouter";
import { ArrowRight, Users, Briefcase, ArrowLeftRight, CheckCircle2, Circle, AlertCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ORG_ID = 1;

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <Card data-testid={`stat-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <CardContent className="pt-5">
        <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${color || "text-foreground"}`} style={{fontFamily: 'var(--font-display)'}}>{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function CycleArc({ pct, size = 52 }: { pct: number; size?: number }) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 75 ? "#22c55e" : pct >= 40 ? "#6366f1" : "#f59e0b";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <circle cx="24" cy="24" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="4" />
      <circle
        cx="24" cy="24" r={r} fill="none"
        stroke={color} strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        className="progress-arc"
      />
      <text x="24" y="28" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="700">{pct}%</text>
    </svg>
  );
}

export default function Dashboard() {
  const { data: org } = useQuery<Organization>({ queryKey: ["/api/orgs/1"] });
  const { data: roles = [] } = useQuery<Role[]>({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
  const { data: members = [] } = useQuery<Member[]>({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
  const { data: tasks = [] } = useQuery<Task[]>({ queryKey: [`/api/orgs/${ORG_ID}/tasks`] });
  const { data: handoffs = [] } = useQuery<Handoff[]>({ queryKey: [`/api/orgs/${ORG_ID}/handoffs`] });

  const activeMembers = members.filter(m => m.status === "active").length;
  const activeRoles = roles.filter(r => r.isActive).length;
  const pendingHandoffs = handoffs.filter(h => h.status === "pending").length;
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const avgCompletion = roles.length
    ? Math.round(roles.reduce((sum, r) => sum + (r.completionRate || 0), 0) / roles.length)
    : 0;

  const recentRoles = roles.slice(0, 4);

  return (
    <div className="p-6 max-w-5xl" data-testid="page-dashboard">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-foreground" style={{fontFamily: 'var(--font-display)'}}>
          {org?.name || "Your Organization"}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{org?.mission}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="Active Roles" value={activeRoles} sub="institutional roles" />
        <StatCard label="Members" value={activeMembers} sub="active participants" />
        <StatCard label="Avg. Completion" value={`${avgCompletion}%`} sub="across all roles" color="text-primary" />
        <StatCard label="Pending Handoffs" value={pendingHandoffs} sub={pendingHandoffs > 0 ? "need attention" : "all clear"} color={pendingHandoffs > 0 ? "text-amber-500" : "text-emerald-600"} />
      </div>

      {/* Roles grid */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-foreground">Active Roles</h2>
          <Link href="/roles" className="text-xs text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recentRoles.map(role => {
            const holder = members.find(m => m.id === role.currentMemberId);
            const roleTasks = tasks.filter(t => t.roleId === role.id);
            const done = roleTasks.filter(t => t.status === "completed").length;
            return (
              <Link key={role.id} href={`/roles/${role.id}`} data-testid={`role-card-${role.id}`}>
                <Card className="hover:border-primary/40 transition-colors cursor-pointer">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-start gap-3">
                      <CycleArc pct={role.completionRate || 0} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">{role.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{role.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {holder ? (
                            <span className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
                              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[9px] font-bold">
                                {holder.avatarInitials}
                              </span>
                              {holder.name}
                              {holder.userRole && (
                                <span className={`px-1.5 py-0 rounded-full text-[10px] font-medium border ${
                                  USER_ROLE_TIER[holder.userRole as UserRole] === 'executive' ? 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/20 dark:text-violet-400 dark:border-violet-800' :
                                  USER_ROLE_TIER[holder.userRole as UserRole] === 'board'     ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-800' :
                                  USER_ROLE_TIER[holder.userRole as UserRole] === 'committee' ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/20 dark:text-sky-400 dark:border-sky-800' :
                                  'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                                }`}>
                                  {USER_ROLE_LABELS[holder.userRole as UserRole] ?? holder.userRole}
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-xs text-amber-500">No holder</span>
                          )}
                          <span className="ml-auto text-xs text-muted-foreground">{done}/{roleTasks.length} tasks</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Tasks + Handoffs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Recent tasks */}
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center justify-between">
              Open Tasks
              <Link href="/roles" className="text-xs text-primary font-normal hover:underline">All roles →</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {tasks.filter(t => t.status !== "completed").slice(0, 5).map(task => {
              const role = roles.find(r => r.id === task.roleId);
              return (
                <div key={task.id} className="flex items-start gap-2 py-1.5 border-b border-border last:border-0">
                  {task.status === "in_progress"
                    ? <Clock size={14} className="text-primary mt-0.5 shrink-0" />
                    : task.priority === "high"
                    ? <AlertCircle size={14} className="text-red-500 mt-0.5 shrink-0" />
                    : <Circle size={14} className="text-muted-foreground mt-0.5 shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{role?.title}</p>
                  </div>
                  <span className={`text-xs font-medium capitalize ${
                    task.priority === "high" ? "priority-high" : task.priority === "medium" ? "priority-medium" : "priority-low"
                  }`}>{task.priority}</span>
                </div>
              );
            })}
            {tasks.filter(t => t.status !== "completed").length === 0 && (
              <p className="text-xs text-muted-foreground py-2 text-center">All tasks complete.</p>
            )}
          </CardContent>
        </Card>

        {/* Handoff log */}
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm font-semibold flex items-center justify-between">
              Handoff Log
              <Link href="/handoffs" className="text-xs text-primary font-normal hover:underline">All →</Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {handoffs.slice(0, 4).map(h => {
              const role = roles.find(r => r.id === h.roleId);
              const outgoing = members.find(m => m.id === h.outgoingMemberId);
              const incoming = members.find(m => m.id === h.incomingMemberId);
              return (
                <div key={h.id} className="flex items-start gap-2 py-1.5 border-b border-border last:border-0">
                  <ArrowLeftRight size={14} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{role?.title}</p>
                    <p className="text-xs text-muted-foreground">{outgoing?.name} → {incoming?.name}</p>
                  </div>
                  <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                    h.status === "completed" ? "badge-completed" : h.status === "pending" ? "badge-pending" : "badge-active"
                  }`}>{h.status}</span>
                </div>
              );
            })}
            {handoffs.length === 0 && (
              <p className="text-xs text-muted-foreground py-2 text-center">No handoffs recorded yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

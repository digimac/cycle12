import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import type { Role, Member, Task, Handoff } from "@shared/schema";
import { ArrowLeft, CheckCircle2, Circle, Clock, AlertCircle, ArrowLeftRight, Plus, Trash2, Edit2, ChevronUp, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";

const ORG_ID = 1;

export default function RoleDetail() {
  const { id } = useParams<{ id: string }>();
  const roleId = Number(id);
  const { toast } = useToast();

  const { data: role } = useQuery<Role>({ queryKey: [`/api/roles/${roleId}`] });
  const { data: members = [] } = useQuery<Member[]>({ queryKey: [`/api/orgs/${ORG_ID}/members`] });
  const { data: tasks = [] } = useQuery<Task[]>({ queryKey: [`/api/roles/${roleId}/tasks`] });
  const { data: handoffs = [] } = useQuery<Handoff[]>({ queryKey: [`/api/roles/${roleId}/handoffs`] });

  const [taskOpen, setTaskOpen] = useState(false);
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", priority: "medium" as "low" | "medium" | "high" });
  const [handoffForm, setHandoffForm] = useState({ incomingMemberId: "", achievements: "", nextSteps: "", departureReason: "", notes: "" });
  const [editingTask, setEditingTask] = useState<number | null>(null);

  const addTask = useMutation({
    mutationFn: () => apiRequest("POST", `/api/roles/${roleId}/tasks`, {
      ...taskForm,
      roleId,
      orgId: ORG_ID,
      status: "pending",
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/roles/${roleId}/tasks`] });
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/tasks`] });
      setTaskOpen(false);
      setTaskForm({ title: "", description: "", priority: "medium" });
      toast({ title: "Task added" });
    },
  });

  const updateTask = useMutation({
    mutationFn: ({ taskId, data }: { taskId: number; data: Partial<Task> }) =>
      apiRequest("PATCH", `/api/tasks/${taskId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/roles/${roleId}/tasks`] });
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/tasks`] });
      setEditingTask(null);
    },
  });

  const deleteTask = useMutation({
    mutationFn: (taskId: number) => apiRequest("DELETE", `/api/tasks/${taskId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/roles/${roleId}/tasks`] });
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/tasks`] });
      toast({ title: "Task deleted" });
    },
  });

  const initiateHandoff = useMutation({
    mutationFn: () => apiRequest("POST", `/api/roles/${roleId}/handoffs`, {
      roleId,
      orgId: ORG_ID,
      outgoingMemberId: role?.currentMemberId,
      incomingMemberId: Number(handoffForm.incomingMemberId),
      achievements: handoffForm.achievements,
      nextSteps: handoffForm.nextSteps,
      departureReason: handoffForm.departureReason,
      notes: handoffForm.notes,
      status: "pending",
      initiatedAt: new Date().toISOString().split("T")[0],
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/roles/${roleId}/handoffs`] });
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/handoffs`] });
      setHandoffOpen(false);
      setHandoffForm({ incomingMemberId: "", achievements: "", nextSteps: "", departureReason: "", notes: "" });
      toast({ title: "Handoff initiated", description: "Both parties need to approve." });
    },
  });

  const updateRole = useMutation({
    mutationFn: (data: Partial<Role>) => apiRequest("PATCH", `/api/roles/${roleId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/roles/${roleId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
    },
  });

  if (!role) return <div className="p-6 text-muted-foreground">Loading...</div>;

  const holder = members.find(m => m.id === role.currentMemberId);
  const completedTasks = tasks.filter(t => t.status === "completed").length;
  const totalTasks = tasks.length;
  const pct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : role.completionRate || 0;

  const cycleStatus = pct >= 75 ? { label: "On Track", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/20" }
    : pct >= 40 ? { label: "In Progress", color: "text-primary", bg: "bg-primary/5" }
    : { label: "Early Stage", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/20" };

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.status === "completed" && b.status !== "completed") return 1;
    if (a.status !== "completed" && b.status === "completed") return -1;
    return (priorityOrder[a.priority] ?? 1) - (priorityOrder[b.priority] ?? 1);
  });

  return (
    <div className="p-6 max-w-4xl" data-testid="page-role-detail">
      {/* Back */}
      <Link href="/roles" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft size={13} /> All Roles
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-bold text-foreground" style={{fontFamily: 'var(--font-display)'}}>{role.title}</h1>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cycleStatus.bg} ${cycleStatus.color}`}>{cycleStatus.label}</span>
          </div>
          <p className="text-sm text-muted-foreground">{role.description}</p>
        </div>

        {/* Progress ring */}
        <div className="shrink-0 flex flex-col items-center">
          <svg width="64" height="64" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="4" />
            <circle cx="24" cy="24" r="20" fill="none"
              stroke={pct >= 75 ? "#22c55e" : pct >= 40 ? "#6366f1" : "#f59e0b"}
              strokeWidth="4" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 20}
              strokeDashoffset={2 * Math.PI * 20 * (1 - pct / 100)}
              className="progress-arc"
            />
            <text x="24" y="28" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="700">{pct}%</text>
          </svg>
          <p className="text-[10px] text-muted-foreground mt-0.5">{completedTasks}/{totalTasks} tasks</p>
        </div>
      </div>

      {/* Current holder */}
      <Card className="mb-4">
        <CardContent className="pt-4 pb-4 px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {holder ? (
                <>
                  <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                    {holder.avatarInitials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{holder.name}</p>
                    <p className="text-xs text-muted-foreground">Current holder · since {role.termStart || "unknown"}</p>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                    <AlertCircle size={16} className="text-amber-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-amber-600">No current holder</p>
                    <p className="text-xs text-muted-foreground">This role is vacant</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Assign holder */}
              <Select
                value={role.currentMemberId?.toString() || "none"}
                onValueChange={v => updateRole.mutate({ currentMemberId: v === "none" ? null : Number(v) })}
              >
                <SelectTrigger className="h-7 text-xs w-36">
                  <SelectValue placeholder="Assign holder" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" className="text-xs">No holder</SelectItem>
                  {members.filter(m => m.status === "active").map(m => (
                    <SelectItem key={m.id} value={m.id.toString()} className="text-xs">{m.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Initiate handoff */}
              <Dialog open={handoffOpen} onOpenChange={setHandoffOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 text-xs flex items-center gap-1" disabled={!role.currentMemberId}>
                    <ArrowLeftRight size={11} /> Handoff
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Initiate Role Handoff</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 py-2">
                    <div>
                      <Label className="text-xs">Incoming Member</Label>
                      <Select value={handoffForm.incomingMemberId} onValueChange={v => setHandoffForm(f => ({ ...f, incomingMemberId: v }))}>
                        <SelectTrigger className="mt-1 h-8 text-sm">
                          <SelectValue placeholder="Select incoming member" />
                        </SelectTrigger>
                        <SelectContent>
                          {members.filter(m => m.status === "active" && m.id !== role.currentMemberId).map(m => (
                            <SelectItem key={m.id} value={m.id.toString()} className="text-sm">{m.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">Achievements during term</Label>
                      <Textarea className="mt-1 text-sm h-16" value={handoffForm.achievements} onChange={e => setHandoffForm(f => ({ ...f, achievements: e.target.value }))} placeholder="Key wins, milestones..." />
                    </div>
                    <div>
                      <Label className="text-xs">Next steps for successor</Label>
                      <Textarea className="mt-1 text-sm h-16" value={handoffForm.nextSteps} onChange={e => setHandoffForm(f => ({ ...f, nextSteps: e.target.value }))} placeholder="Priorities, open items..." />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Departure reason</Label>
                        <Input className="mt-1 h-8 text-sm" value={handoffForm.departureReason} onChange={e => setHandoffForm(f => ({ ...f, departureReason: e.target.value }))} placeholder="Term ended, resigned..." />
                      </div>
                      <div>
                        <Label className="text-xs">Additional notes</Label>
                        <Input className="mt-1 h-8 text-sm" value={handoffForm.notes} onChange={e => setHandoffForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional" />
                      </div>
                    </div>
                    <Button onClick={() => initiateHandoff.mutate()} disabled={!handoffForm.incomingMemberId || initiateHandoff.isPending} className="w-full h-8 text-sm">
                      Initiate Handoff
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tasks */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">Tasks ({totalTasks})</h2>
          <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="h-7 text-xs flex items-center gap-1">
                <Plus size={11} /> Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Task</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <div>
                  <Label className="text-xs">Title</Label>
                  <Input className="mt-1 h-8 text-sm" value={taskForm.title} onChange={e => setTaskForm(f => ({ ...f, title: e.target.value }))} placeholder="Task title" />
                </div>
                <div>
                  <Label className="text-xs">Description</Label>
                  <Textarea className="mt-1 text-sm h-16" value={taskForm.description} onChange={e => setTaskForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional details" />
                </div>
                <div>
                  <Label className="text-xs">Priority</Label>
                  <Select value={taskForm.priority} onValueChange={v => setTaskForm(f => ({ ...f, priority: v as "low" | "medium" | "high" }))}>
                    <SelectTrigger className="mt-1 h-8 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low" className="text-sm">Low</SelectItem>
                      <SelectItem value="medium" className="text-sm">Medium</SelectItem>
                      <SelectItem value="high" className="text-sm">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={() => addTask.mutate()} disabled={!taskForm.title || addTask.isPending} className="w-full h-8 text-sm">
                  Add Task
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-1.5">
          {sortedTasks.map(task => (
            <div key={task.id} data-testid={`task-${task.id}`}
              className={`flex items-start gap-2.5 p-2.5 rounded-lg border border-border hover:bg-muted/30 transition-colors group ${
                task.status === "completed" ? "opacity-60" : ""
              }`}
            >
              {/* Status toggle */}
              <button
                onClick={() => updateTask.mutate({ taskId: task.id, data: {
                  status: task.status === "completed" ? "pending" : task.status === "in_progress" ? "completed" : "in_progress"
                }})}
                className="mt-0.5 shrink-0 hover:scale-110 transition-transform"
              >
                {task.status === "completed"
                  ? <CheckCircle2 size={15} className="text-emerald-500" />
                  : task.status === "in_progress"
                  ? <Clock size={15} className="text-primary" />
                  : <Circle size={15} className="text-muted-foreground" />}
              </button>

              <div className="flex-1 min-w-0">
                {editingTask === task.id ? (
                  <Input
                    className="h-6 text-xs px-1"
                    defaultValue={task.title}
                    autoFocus
                    onBlur={e => updateTask.mutate({ taskId: task.id, data: { title: e.target.value } })}
                    onKeyDown={e => {
                      if (e.key === "Enter") updateTask.mutate({ taskId: task.id, data: { title: e.currentTarget.value } });
                      if (e.key === "Escape") setEditingTask(null);
                    }}
                  />
                ) : (
                  <p className={`text-xs font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                    {task.title}
                  </p>
                )}
                {task.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{task.description}</p>}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className={`text-[10px] font-medium capitalize ${
                  task.priority === "high" ? "priority-high" : task.priority === "medium" ? "priority-medium" : "priority-low"
                }`}>{task.priority}</span>
                <button onClick={() => setEditingTask(task.id)} className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-primary transition-all">
                  <Edit2 size={11} />
                </button>
                <button onClick={() => deleteTask.mutate(task.id)} className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-destructive transition-all">
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          ))}
          {tasks.length === 0 && (
            <p className="text-xs text-muted-foreground py-3 text-center">No tasks yet. Add the first one.</p>
          )}
        </div>
      </div>

      {/* Handoff history */}
      {handoffs.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-foreground mb-3">Handoff History</h2>
          <div className="space-y-2">
            {handoffs.map(h => {
              const outgoing = members.find(m => m.id === h.outgoingMemberId);
              const incoming = members.find(m => m.id === h.incomingMemberId);
              return (
                <div key={h.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-border text-xs">
                  <ArrowLeftRight size={13} className="text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <span className="font-medium">{outgoing?.name || "?"}</span>
                    <span className="text-muted-foreground"> → </span>
                    <span className="font-medium">{incoming?.name || "?"}</span>
                    {h.achievements && <p className="text-muted-foreground mt-0.5 line-clamp-1">{h.achievements}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      h.status === "completed" ? "badge-completed" : "badge-pending"
                    }`}>{h.status}</span>
                    <p className="text-muted-foreground mt-0.5">{h.initiatedAt}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

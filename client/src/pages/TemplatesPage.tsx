import { useQuery, useMutation } from "@tanstack/react-query";
import type { Role, Template } from "@shared/schema";
import { Plus, Copy, Trash2, LayoutTemplate } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useState } from "react";

const ORG_ID = 1;

export default function TemplatesPage() {
  const { data: templates = [] } = useQuery<Template[]>({ queryKey: [`/api/orgs/${ORG_ID}/templates`] });
  const { data: roles = [] } = useQuery<Role[]>({ queryKey: [`/api/orgs/${ORG_ID}/roles`] });
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", defaultTasks: "" });

  const createTemplate = useMutation({
    mutationFn: () => apiRequest("POST", `/api/orgs/${ORG_ID}/templates`, {
      ...form,
      orgId: ORG_ID,
      defaultTasks: form.defaultTasks
        ? form.defaultTasks.split("\n").map(t => t.trim()).filter(Boolean).map(title => ({ title, priority: "medium" }))
        : [],
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/templates`] });
      setOpen(false);
      setForm({ title: "", description: "", defaultTasks: "" });
      toast({ title: "Template created" });
    },
  });

  const applyTemplate = useMutation({
    mutationFn: ({ templateId, roleId }: { templateId: number; roleId: number }) =>
      apiRequest("POST", `/api/templates/${templateId}/apply`, { roleId }),
    onSuccess: (_, { roleId }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/roles/${roleId}/tasks`] });
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/tasks`] });
      toast({ title: "Template applied", description: "Tasks added to the role." });
    },
  });

  const deleteTemplate = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/templates/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/orgs/${ORG_ID}/templates`] });
      toast({ title: "Template deleted" });
    },
  });

  return (
    <div className="p-6 max-w-3xl" data-testid="page-templates">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground" style={{fontFamily: 'var(--font-display)'}}>Templates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Reusable task sets for roles. Apply to any role to seed tasks instantly.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center gap-1.5 h-8 text-xs">
              <Plus size={13} /> New Template
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="t-title" className="text-xs">Title</Label>
                <Input id="t-title" className="mt-1 h-8 text-sm" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Chapter President Onboarding" />
              </div>
              <div>
                <Label htmlFor="t-desc" className="text-xs">Description</Label>
                <Textarea id="t-desc" className="mt-1 text-sm h-16" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What this template is for..." />
              </div>
              <div>
                <Label htmlFor="t-tasks" className="text-xs">Default Tasks (one per line)</Label>
                <Textarea id="t-tasks" className="mt-1 text-sm h-24" value={form.defaultTasks} onChange={e => setForm(f => ({ ...f, defaultTasks: e.target.value }))} placeholder="Review bylaws\nSchedule first team meeting\nMeet with outgoing holder" />
              </div>
              <Button onClick={() => createTemplate.mutate()} disabled={!form.title || createTemplate.isPending} className="w-full h-8 text-sm">
                Create Template
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-3">
        {templates.map(template => (
          <Card key={template.id} data-testid={`template-card-${template.id}`}>
            <CardContent className="pt-4 pb-4 px-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground">{template.title}</p>
                  {template.description && <p className="text-xs text-muted-foreground mt-0.5">{template.description}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">
                    {(template.defaultTasks as any[])?.length || 0} tasks
                  </Badge>
                  <button
                    onClick={() => deleteTemplate.mutate(template.id)}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {/* Task preview */}
              {(template.defaultTasks as any[])?.length > 0 && (
                <div className="mb-3">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-medium mb-1">Tasks</p>
                  <div className="space-y-0.5">
                    {(template.defaultTasks as any[]).slice(0, 4).map((t: any, i: number) => (
                      <p key={i} className="text-xs text-foreground/70">· {t.title || t}</p>
                    ))}
                    {(template.defaultTasks as any[]).length > 4 && (
                      <p className="text-xs text-muted-foreground">+{(template.defaultTasks as any[]).length - 4} more</p>
                    )}
                  </div>
                </div>
              )}

              {/* Apply to role */}
              {roles.length > 0 && (
                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <p className="text-xs text-muted-foreground">Apply to:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {roles.filter(r => r.isActive).slice(0, 5).map(role => (
                      <button
                        key={role.id}
                        data-testid={`apply-template-${template.id}-role-${role.id}`}
                        onClick={() => applyTemplate.mutate({ templateId: template.id, roleId: role.id })}
                        className="flex items-center gap-1 text-xs px-2 py-0.5 rounded border border-border hover:bg-muted transition-colors"
                      >
                        <Copy size={10} /> {role.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {templates.length === 0 && (
        <div className="py-16 text-center text-muted-foreground">
          <LayoutTemplate size={36} className="mx-auto mb-3 opacity-30" />
          <h3 className="font-semibold text-foreground">No templates yet</h3>
          <p className="text-sm mt-1 max-w-sm mx-auto">Templates let you define reusable task sets. Apply them to roles to instantly seed the work ahead.</p>
        </div>
      )}
    </div>
  );
}

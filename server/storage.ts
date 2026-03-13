import { organizations, roles, members, tasks, handoffs, templates } from "@shared/schema";
import type { Organization, Role, Member, Task, Handoff, Template, InsertRole, InsertMember, InsertTask, InsertHandoff, InsertTemplate } from "@shared/schema";

// --- In-memory storage ---

export interface IStorage {
  getOrg(id: number): Promise<Organization | undefined>;
  getRoles(orgId: number): Promise<Role[]>;
  getRole(id: number): Promise<Role | undefined>;
  createRole(data: InsertRole): Promise<Role>;
  updateRole(id: number, data: Partial<Role>): Promise<Role | undefined>;
  getMembers(orgId: number): Promise<Member[]>;
  createMember(data: InsertMember): Promise<Member>;
  updateMember(id: number, data: Partial<Member>): Promise<Member | undefined>;
  getTasks(orgId: number): Promise<Task[]>;
  getTasksByRole(roleId: number): Promise<Task[]>;
  createTask(data: InsertTask): Promise<Task>;
  updateTask(id: number, data: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: number): Promise<void>;
  getHandoffs(orgId: number): Promise<Handoff[]>;
  getHandoffsByRole(roleId: number): Promise<Handoff[]>;
  createHandoff(data: InsertHandoff): Promise<Handoff>;
  updateHandoff(id: number, data: Partial<Handoff>): Promise<Handoff | undefined>;
  getTemplates(orgId: number): Promise<Template[]>;
  getTemplate(id: number): Promise<Template | undefined>;
  createTemplate(data: InsertTemplate): Promise<Template>;
  deleteTemplate(id: number): Promise<void>;
  applyTemplate(template: Template, roleId: number): Promise<Task[]>;
}

class MemStorage implements IStorage {
  private orgs: Map<number, Organization> = new Map();
  private roles: Map<number, Role> = new Map();
  private members: Map<number, Member> = new Map();
  private tasks: Map<number, Task> = new Map();
  private handoffs: Map<number, Handoff> = new Map();
  private templates: Map<number, Template> = new Map();
  private nextId = { org: 2, role: 10, member: 10, task: 100, handoff: 10, template: 10 };

  constructor() {
    this._seed();
  }

  private _seed() {
    // Org
    const org: Organization = {
      id: 1,
      name: "Alpha Sigma Phi - Gamma Chapter",
      mission: "Building better men through brotherhood, scholarship, and service.",
      logoUrl: null,
      createdAt: new Date("2020-01-01"),
    };
    this.orgs.set(1, org);

    // Members
    const memberList: Member[] = [
      { id: 1, orgId: 1, name: "James Whitfield",  email: "jwhit@example.com",  avatarInitials: "JW", status: "active",   userRole: "president",        joinedAt: new Date("2022-09-01"), bio: null },
      { id: 2, orgId: 1, name: "Marcus Chen",      email: "mchen@example.com",  avatarInitials: "MC", status: "active",   userRole: "vp",               joinedAt: new Date("2022-09-01"), bio: null },
      { id: 3, orgId: 1, name: "Derek Osei",       email: "dosei@example.com",  avatarInitials: "DO", status: "active",   userRole: "treasurer",        joinedAt: new Date("2023-01-15"), bio: null },
      { id: 4, orgId: 1, name: "Priya Nair",       email: "pnair@example.com",  avatarInitials: "PN", status: "active",   userRole: "secretary",        joinedAt: new Date("2023-01-15"), bio: null },
      { id: 5, orgId: 1, name: "Caleb Torres",     email: "ctorr@example.com",  avatarInitials: "CT", status: "active",   userRole: "committee_chair",  joinedAt: new Date("2023-08-01"), bio: null },
      { id: 6, orgId: 1, name: "Aisha Williams",   email: "awill@example.com",  avatarInitials: "AW", status: "active",   userRole: "committee_chair",  joinedAt: new Date("2023-08-01"), bio: null },
      { id: 7, orgId: 1, name: "Nathan Park",      email: "npark@example.com",  avatarInitials: "NP", status: "active",   userRole: "general_member",   joinedAt: new Date("2024-01-10"), bio: null },
      { id: 8, orgId: 1, name: "Sofia Reyes",      email: "sreyes@example.com", avatarInitials: "SR", status: "active",   userRole: "general_member",   joinedAt: new Date("2024-01-10"), bio: null },
      { id: 9, orgId: 1, name: "Eli Grant",        email: "egrant@example.com", avatarInitials: "EG", status: "inactive", userRole: "general_member",   joinedAt: new Date("2021-09-01"), bio: null },
    ];
    memberList.forEach(m => this.members.set(m.id, m));
    this.nextId.member = 10;

    // Roles
    const roleList: Role[] = [
      { id: 1, orgId: 1, title: "Chapter President",        description: "Leads chapter meetings, represents the chapter externally, and sets strategic direction.",  currentMemberId: 1, isActive: true, termStart: "2024-01-01", termEnd: "2024-12-31", completionRate: 72, createdAt: new Date("2020-01-01") },
      { id: 2, orgId: 1, title: "Vice President",            description: "Supports the president, oversees internal operations, and manages committees.",               currentMemberId: 2, isActive: true, termStart: "2024-01-01", termEnd: "2024-12-31", completionRate: 55, createdAt: new Date("2020-01-01") },
      { id: 3, orgId: 1, title: "Treasurer",                 description: "Manages chapter finances, budget planning, dues collection, and financial reporting.",        currentMemberId: 3, isActive: true, termStart: "2024-01-01", termEnd: "2024-12-31", completionRate: 88, createdAt: new Date("2020-01-01") },
      { id: 4, orgId: 1, title: "Secretary",                 description: "Maintains chapter records, meeting minutes, and manages official correspondence.",            currentMemberId: 4, isActive: true, termStart: "2024-01-01", termEnd: "2024-12-31", completionRate: 40, createdAt: new Date("2020-01-01") },
      { id: 5, orgId: 1, title: "Philanthropy Chair",        description: "Plans and executes community service events and philanthropic initiatives.",                  currentMemberId: 5, isActive: true, termStart: "2024-06-01", termEnd: "2024-12-31", completionRate: 30, createdAt: new Date("2020-01-01") },
      { id: 6, orgId: 1, title: "Recruitment Chair",         description: "Leads new member recruitment efforts and manages rush events.",                             currentMemberId: 6, isActive: true, termStart: "2024-06-01", termEnd: "2024-12-31", completionRate: 60, createdAt: new Date("2020-01-01") },
      { id: 7, orgId: 1, title: "Historian",                 description: "Documents chapter events, maintains photo archives, and curates chapter memory.",            currentMemberId: null, isActive: true, termStart: null, termEnd: null, completionRate: 0, createdAt: new Date("2020-01-01") },
      { id: 8, orgId: 1, title: "Alumni Relations Chair",    description: "Bridges active chapter and alumni network, organizes alumni events and outreach.",          currentMemberId: null, isActive: true, termStart: null, termEnd: null, completionRate: 0, createdAt: new Date("2020-01-01") },
      { id: 9, orgId: 1, title: "Risk Manager (Archived)",   description: "Oversaw risk management and compliance. Merged into VP role.",                              currentMemberId: null, isActive: false, termStart: null, termEnd: null, completionRate: 100, createdAt: new Date("2020-01-01") },
    ];
    roleList.forEach(r => this.roles.set(r.id, r));
    this.nextId.role = 10;

    // Tasks
    const taskList: Task[] = [
      // President tasks
      { id: 1,  orgId: 1, roleId: 1, title: "Prepare Q3 chapter report",         description: "Summarize chapter activities and metrics for national org.", status: "in_progress", priority: "high",   createdAt: new Date("2024-07-01"), completedAt: null },
      { id: 2,  orgId: 1, roleId: 1, title: "Schedule exec board retreat",        description: "Coordinate a half-day planning session for all officers.",   status: "pending",     priority: "medium", createdAt: new Date("2024-07-05"), completedAt: null },
      { id: 3,  orgId: 1, roleId: 1, title: "Meet with national rep",             description: null,                                                         status: "completed",   priority: "high",   createdAt: new Date("2024-06-01"), completedAt: new Date("2024-06-20") },
      // VP tasks
      { id: 4,  orgId: 1, roleId: 2, title: "Review committee budgets",           description: null,                                                         status: "pending",     priority: "medium", createdAt: new Date("2024-07-01"), completedAt: null },
      { id: 5,  orgId: 1, roleId: 2, title: "Onboard new committee chairs",       description: "Introduce Caleb and Aisha to their committee responsibilities.", status: "completed", priority: "high",   createdAt: new Date("2024-06-10"), completedAt: new Date("2024-07-01") },
      // Treasurer tasks
      { id: 6,  orgId: 1, roleId: 3, title: "Collect summer dues",                description: "Send reminders and track payments from all active members.", status: "completed",   priority: "high",   createdAt: new Date("2024-06-01"), completedAt: new Date("2024-07-15") },
      { id: 7,  orgId: 1, roleId: 3, title: "File Q2 financial report",           description: null,                                                         status: "completed",   priority: "medium", createdAt: new Date("2024-07-01"), completedAt: new Date("2024-07-10") },
      { id: 8,  orgId: 1, roleId: 3, title: "Update budget projections",          description: null,                                                         status: "in_progress", priority: "medium", createdAt: new Date("2024-07-10"), completedAt: null },
      // Secretary tasks
      { id: 9,  orgId: 1, roleId: 4, title: "Archive June meeting minutes",       description: null,                                                         status: "pending",     priority: "low",    createdAt: new Date("2024-07-01"), completedAt: null },
      { id: 10, orgId: 1, roleId: 4, title: "Draft fall semester calendar",       description: null,                                                         status: "pending",     priority: "medium", createdAt: new Date("2024-07-05"), completedAt: null },
      // Philanthropy tasks
      { id: 11, orgId: 1, roleId: 5, title: "Plan fall food drive",               description: null,                                                         status: "pending",     priority: "high",   createdAt: new Date("2024-07-01"), completedAt: null },
      { id: 12, orgId: 1, roleId: 5, title: "Contact community partners",         description: null,                                                         status: "pending",     priority: "medium", createdAt: new Date("2024-07-05"), completedAt: null },
    ];
    taskList.forEach(t => this.tasks.set(t.id, t));
    this.nextId.task = 100;

    // Handoffs
    const handoffList: Handoff[] = [
      {
        id: 1, orgId: 1, roleId: 5, outgoingMemberId: 7, incomingMemberId: 5,
        status: "completed", initiatedAt: "2024-06-01", completedAt: "2024-06-15",
        achievements: "Ran 3 successful service events, raised $2,400 for local food bank.",
        nextSteps: "Fall food drive scheduled for October. Partner contacts in shared drive.",
        departureReason: "Term ended", notes: null,
        outgoingApproved: true, incomingApproved: true,
      },
      {
        id: 2, orgId: 1, roleId: 6, outgoingMemberId: 8, incomingMemberId: 6,
        status: "pending", initiatedAt: "2024-07-10", completedAt: null,
        achievements: "Recruited 12 new members last semester, best in 3 years.",
        nextSteps: "Fall rush starts August 25. Venue booked. Follow up with leads list.",
        departureReason: "Stepping down early", notes: "Sofia has detailed notes to share.",
        outgoingApproved: true, incomingApproved: false,
      },
    ];
    handoffList.forEach(h => this.handoffs.set(h.id, h));
    this.nextId.handoff = 10;

    // Templates
    const templateList: Template[] = [
      {
        id: 1, orgId: 1, title: "Officer Onboarding",
        description: "Standard tasks for any incoming officer.",
        defaultTasks: [
          { title: "Schedule handoff meeting with outgoing officer", priority: "high" },
          { title: "Review role documentation and bylaws", priority: "high" },
          { title: "Update contact lists and shared drive access", priority: "medium" },
          { title: "Attend first exec board meeting", priority: "medium" },
          { title: "Set 90-day goals", priority: "medium" },
        ],
        createdAt: new Date("2024-01-01"),
      },
      {
        id: 2, orgId: 1, title: "End-of-Term Closeout",
        description: "Tasks to complete before handing off a role.",
        defaultTasks: [
          { title: "Write end-of-term summary report", priority: "high" },
          { title: "Archive all documents to shared drive", priority: "high" },
          { title: "Update role handbook with lessons learned", priority: "medium" },
          { title: "Introduce incoming officer to key contacts", priority: "medium" },
        ],
        createdAt: new Date("2024-01-01"),
      },
    ];
    templateList.forEach(t => this.templates.set(t.id, t));
    this.nextId.template = 10;
  }

  async getOrg(id: number) { return this.orgs.get(id); }

  async getRoles(orgId: number) {
    return [...this.roles.values()].filter(r => r.orgId === orgId);
  }
  async getRole(id: number) { return this.roles.get(id); }
  async createRole(data: InsertRole): Promise<Role> {
    const role: Role = { ...data, id: this.nextId.role++, createdAt: new Date(), completionRate: 0, currentMemberId: data.currentMemberId ?? null, termStart: data.termStart ?? null, termEnd: data.termEnd ?? null, isActive: data.isActive ?? true };
    this.roles.set(role.id, role);
    return role;
  }
  async updateRole(id: number, data: Partial<Role>) {
    const r = this.roles.get(id);
    if (!r) return undefined;
    const updated = { ...r, ...data };
    this.roles.set(id, updated);
    // Recompute completion rate if tasks exist
    const roleTasks = [...this.tasks.values()].filter(t => t.roleId === id);
    if (roleTasks.length > 0) {
      const done = roleTasks.filter(t => t.status === "completed").length;
      updated.completionRate = Math.round((done / roleTasks.length) * 100);
      this.roles.set(id, updated);
    }
    return updated;
  }

  async getMembers(orgId: number) {
    return [...this.members.values()].filter(m => m.orgId === orgId);
  }
  async createMember(data: InsertMember): Promise<Member> {
    const member: Member = { ...data, id: this.nextId.member++, joinedAt: new Date(), bio: data.bio ?? null, userRole: data.userRole ?? null };
    this.members.set(member.id, member);
    return member;
  }
  async updateMember(id: number, data: Partial<Member>) {
    const m = this.members.get(id);
    if (!m) return undefined;
    const updated = { ...m, ...data };
    this.members.set(id, updated);
    return updated;
  }

  async getTasks(orgId: number) {
    return [...this.tasks.values()].filter(t => t.orgId === orgId);
  }
  async getTasksByRole(roleId: number) {
    return [...this.tasks.values()].filter(t => t.roleId === roleId);
  }
  async createTask(data: InsertTask): Promise<Task> {
    const task: Task = { ...data, id: this.nextId.task++, createdAt: new Date(), completedAt: null, description: data.description ?? null };
    this.tasks.set(task.id, task);
    // Update role completion rate
    await this.updateRole(data.roleId, {});
    return task;
  }
  async updateTask(id: number, data: Partial<Task>) {
    const t = this.tasks.get(id);
    if (!t) return undefined;
    const updated = { ...t, ...data };
    if (data.status === "completed" && !t.completedAt) updated.completedAt = new Date();
    if (data.status && data.status !== "completed") updated.completedAt = null;
    this.tasks.set(id, updated);
    await this.updateRole(t.roleId, {});
    return updated;
  }
  async deleteTask(id: number) {
    const t = this.tasks.get(id);
    this.tasks.delete(id);
    if (t) await this.updateRole(t.roleId, {});
  }

  async getHandoffs(orgId: number) {
    return [...this.handoffs.values()].filter(h => h.orgId === orgId);
  }
  async getHandoffsByRole(roleId: number) {
    return [...this.handoffs.values()].filter(h => h.roleId === roleId);
  }
  async createHandoff(data: InsertHandoff): Promise<Handoff> {
    const handoff: Handoff = {
      ...data,
      id: this.nextId.handoff++,
      outgoingApproved: false,
      incomingApproved: false,
      completedAt: null,
      achievements: data.achievements ?? null,
      nextSteps: data.nextSteps ?? null,
      departureReason: data.departureReason ?? null,
      notes: data.notes ?? null,
    };
    this.handoffs.set(handoff.id, handoff);
    return handoff;
  }
  async updateHandoff(id: number, data: Partial<Handoff>) {
    const h = this.handoffs.get(id);
    if (!h) return undefined;
    const updated = { ...h, ...data };
    this.handoffs.set(id, updated);
    return updated;
  }

  async getTemplates(orgId: number) {
    return [...this.templates.values()].filter(t => t.orgId === orgId);
  }
  async getTemplate(id: number) { return this.templates.get(id); }
  async createTemplate(data: InsertTemplate): Promise<Template> {
    const template: Template = { ...data, id: this.nextId.template++, createdAt: new Date(), description: data.description ?? null };
    this.templates.set(template.id, template);
    return template;
  }
  async deleteTemplate(id: number) { this.templates.delete(id); }
  async applyTemplate(template: Template, roleId: number): Promise<Task[]> {
    const role = this.roles.get(roleId);
    if (!role) throw new Error("Role not found");
    const created: Task[] = [];
    for (const t of (template.defaultTasks as any[])) {
      const task = await this.createTask({
        orgId: role.orgId,
        roleId,
        title: t.title,
        description: null,
        priority: t.priority || "medium",
        status: "pending",
      });
      created.push(task);
    }
    return created;
  }
}

export const storage = new MemStorage();

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Org
  app.get("/api/orgs/:orgId", async (req, res) => {
    const org = await storage.getOrg(Number(req.params.orgId));
    if (!org) return res.status(404).json({ message: "Not found" });
    res.json(org);
  });

  // Roles
  app.get("/api/orgs/:orgId/roles", async (req, res) => {
    res.json(await storage.getRoles(Number(req.params.orgId)));
  });
  app.get("/api/roles/:roleId", async (req, res) => {
    const role = await storage.getRole(Number(req.params.roleId));
    if (!role) return res.status(404).json({ message: "Not found" });
    res.json(role);
  });
  app.post("/api/orgs/:orgId/roles", async (req, res) => {
    res.status(201).json(await storage.createRole(req.body));
  });
  app.patch("/api/roles/:roleId", async (req, res) => {
    const role = await storage.updateRole(Number(req.params.roleId), req.body);
    if (!role) return res.status(404).json({ message: "Not found" });
    res.json(role);
  });

  // Members
  app.get("/api/orgs/:orgId/members", async (req, res) => {
    res.json(await storage.getMembers(Number(req.params.orgId)));
  });
  app.post("/api/orgs/:orgId/members", async (req, res) => {
    res.status(201).json(await storage.createMember(req.body));
  });
  app.patch("/api/members/:memberId", async (req, res) => {
    const member = await storage.updateMember(Number(req.params.memberId), req.body);
    if (!member) return res.status(404).json({ message: "Not found" });
    res.json(member);
  });

  // Tasks
  app.get("/api/orgs/:orgId/tasks", async (req, res) => {
    res.json(await storage.getTasks(Number(req.params.orgId)));
  });
  app.get("/api/roles/:roleId/tasks", async (req, res) => {
    res.json(await storage.getTasksByRole(Number(req.params.roleId)));
  });
  app.post("/api/roles/:roleId/tasks", async (req, res) => {
    res.status(201).json(await storage.createTask(req.body));
  });
  app.patch("/api/tasks/:taskId", async (req, res) => {
    const task = await storage.updateTask(Number(req.params.taskId), req.body);
    if (!task) return res.status(404).json({ message: "Not found" });
    res.json(task);
  });
  app.delete("/api/tasks/:taskId", async (req, res) => {
    await storage.deleteTask(Number(req.params.taskId));
    res.status(204).send();
  });

  // Handoffs
  app.get("/api/orgs/:orgId/handoffs", async (req, res) => {
    res.json(await storage.getHandoffs(Number(req.params.orgId)));
  });
  app.get("/api/roles/:roleId/handoffs", async (req, res) => {
    res.json(await storage.getHandoffsByRole(Number(req.params.roleId)));
  });
  app.post("/api/roles/:roleId/handoffs", async (req, res) => {
    res.status(201).json(await storage.createHandoff(req.body));
  });
  app.patch("/api/handoffs/:handoffId", async (req, res) => {
    const handoff = await storage.updateHandoff(Number(req.params.handoffId), req.body);
    if (!handoff) return res.status(404).json({ message: "Not found" });
    res.json(handoff);
  });

  // Templates
  app.get("/api/orgs/:orgId/templates", async (req, res) => {
    res.json(await storage.getTemplates(Number(req.params.orgId)));
  });
  app.post("/api/orgs/:orgId/templates", async (req, res) => {
    res.status(201).json(await storage.createTemplate(req.body));
  });
  app.delete("/api/templates/:templateId", async (req, res) => {
    await storage.deleteTemplate(Number(req.params.templateId));
    res.status(204).send();
  });
  app.post("/api/templates/:templateId/apply", async (req, res) => {
    const { roleId } = req.body;
    const template = await storage.getTemplate(Number(req.params.templateId));
    if (!template) return res.status(404).json({ message: "Template not found" });
    const tasks = await storage.applyTemplate(template, roleId);
    res.status(201).json(tasks);
  });

  const httpServer = createServer(app);
  return httpServer;
}

import express, { type Express } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { log } from "./vite";

export function serveStatic(app: Express) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distPath = path.resolve(__dirname, "../dist/public");
  app.use(express.static(distPath));
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
  log("Serving static files from " + distPath);
}

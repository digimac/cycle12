import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const outDir = path.resolve(__dirname, "../dist");

// 1. Build client
console.log("Building client...");
execSync("npx vite build", { stdio: "inherit" });

// 2. Build server
console.log("Building server...");
execSync(
  "npx esbuild server/index.ts --bundle --platform=node --outfile=dist/server.js --external:vite --external:@vitejs/plugin-react",
  { stdio: "inherit" }
);

console.log("Build complete. Output:", outDir);

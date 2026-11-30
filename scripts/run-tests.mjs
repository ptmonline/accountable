// Runs every test set in turn, even when an earlier one fails, then prints a summary.
// Exits with 1 if any set failed, so `npm test` fails.

import { spawnSync } from "node:child_process";

const sets = [
  ["Frontend unit tests (Vitest)", "npm", ["run", "test:frontend"]],
  ["Backend tests (pytest)", "npm", ["run", "test:backend"]],
  ["End-to-end tests (Playwright)", "npm", ["run", "test:e2e"]],
];

const results = sets.map(([name, command, args]) => {
  console.log(`\n=== ${name} ===\n`);
  const run = spawnSync(command, args, { stdio: "inherit", shell: process.platform === "win32" });
  return { name, passed: run.status === 0 };
});

console.log("\n=== Summary ===");
for (const { name, passed } of results) console.log(`${passed ? "PASS" : "FAIL"}  ${name}`);

process.exit(results.every((result) => result.passed) ? 0 : 1);

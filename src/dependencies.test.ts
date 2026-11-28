import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const lock = JSON.parse(
  readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"),
) as {
  packages: Record<string, { version?: string }>;
};

function versionParts(version: string): number[] {
  return version.split(".").map((part) => Number.parseInt(part, 10) || 0);
}

function isAtLeast(actual: string, minimum: string): boolean {
  const a = versionParts(actual);
  const b = versionParts(minimum);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const left = a[i] ?? 0;
    const right = b[i] ?? 0;
    if (left !== right) return left > right;
  }
  return true;
}

const securityFloors: Record<string, string> = {
  "fast-uri": "3.1.7",
  fastify: "5.12.2",
  "find-my-way": "9.7.0",
  postcss: "8.5.18",
  "source-map-js": "1.2.2",
  tinypool: "2.1.2",
  vite: "7.3.7",
  zod: "4.6.6",
};

describe("dependency security pins", () => {
  for (const [name, minimum] of Object.entries(securityFloors)) {
    test(`${name} resolves to at least ${minimum}`, () => {
      const entry = lock.packages[`node_modules/${name}`];
      expect(entry?.version, `${name} is missing from the lockfile`).toBeDefined();
      expect(
        isAtLeast(entry.version as string, minimum),
        `${name} resolved to ${entry.version}, expected >= ${minimum}`,
      ).toBe(true);
    });
  }
});

import { describe, expect, it } from "vitest";

import { POLARIS_URL } from "../app/polaris-url";
import { addDocumentResponseHeaders } from "../app/shopify.server";
import { sourceWithoutComments } from "./helpers/module-source";

/**
 * Polaris web components stay on 1.x (quick task 261219-3u1).
 *
 * From @shopify/shopify-app-react-router 4.0.0 the library's default Polaris
 * script is polaris-2.js, which restyles the whole admin UI. This app pins
 * @shopify/polaris-types@1.0.1 and stays on 1.x, so every place that names a
 * Polaris script — the server's preload `Link` header, the shell's
 * AppProvider, the error banner and the login page — must name the SAME URL,
 * from one constant. Dropping any one of these homes is a silent switch to 2.x
 * for that surface, which is what this suite catches.
 */

const POLARIS_1 = "https://cdn.shopify.com/shopifycloud/polaris-1.js";

const CONSUMERS = [
  "app/shopify.server.ts",
  "app/routes/app.tsx",
  "app/routes/auth.login/route.tsx",
] as const;

describe("app/polaris-url.ts", () => {
  it("pins the Polaris 1.x script", () => {
    expect(POLARIS_URL).toBe(POLARIS_1);
  });

  it("imports nothing — route components load it, so it ships to the client", () => {
    const source = sourceWithoutComments("app/polaris-url.ts");
    expect(source).toContain("export const POLARIS_URL");
    expect(source).not.toMatch(/\bimport\b/);
  });
});

describe("the real library's document headers", () => {
  it("preloads the pinned 1.x script, never 2.x", () => {
    const headers = new Headers();
    addDocumentResponseHeaders(
      new Request(
        "https://app.creditguard.test/app?shop=credit-guard-demo.myshopify.com",
      ),
      headers,
    );

    const link = headers.get("Link");
    expect(link).not.toBeNull();
    expect(link).toContain(`<${POLARIS_URL}>; rel="preload"; as="script"`);
    expect(link).not.toContain("polaris-2");
  });
});

describe("every pin home uses the shared constant", () => {
  it("passes it to shopifyApp() as polarisUrl", () => {
    const source = sourceWithoutComments("app/shopify.server.ts");
    expect(source).toContain("shopifyApp({");
    expect(source).toMatch(/polarisUrl:\s*POLARIS_URL/);
  });

  it("gives the shell exactly one AppProvider, with apiKey and the pinned URL, no embedded flag", () => {
    const source = sourceWithoutComments("app/routes/app.tsx");
    const openings = source.match(/<AppProvider\b[^>]*>/g) ?? [];

    expect(openings).toHaveLength(1);
    expect(openings[0]).toContain("apiKey={apiKey}");
    expect(openings[0]).toContain("polarisUrl={POLARIS_URL}");
    expect(openings[0]).not.toMatch(/\bembedded\b/);
  });

  it("loads the pinned script itself on the error banner", () => {
    const source = sourceWithoutComments("app/routes/app.tsx");
    expect(source).toContain("export function ErrorBoundary");
    expect(source).toMatch(/<script src=\{POLARIS_URL\}/);
  });

  it("loads the pinned script itself on the login page, with no AppProvider", () => {
    const source = sourceWithoutComments("app/routes/auth.login/route.tsx");
    expect(source).toContain("export default function Auth");
    expect(source).not.toContain("AppProvider");
    expect(source).toMatch(/<script src=\{POLARIS_URL\}/);
  });

  it("keeps the URL in ONE home — no consumer spells it out", () => {
    for (const file of CONSUMERS) {
      const source = sourceWithoutComments(file);
      expect(source.length).toBeGreaterThan(200);
      expect(source).not.toContain("shopifycloud/polaris");
    }
  });
});

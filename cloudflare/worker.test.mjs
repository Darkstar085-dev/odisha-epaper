import assert from "node:assert/strict";
import test from "node:test";

import worker from "./worker.mjs";

const originalFetch = globalThis.fetch;

test("dispatches the main workflow with the configured GitHub token", async () => {
  let request;
  globalThis.fetch = async (url, options) => {
    request = { url, options };
    return new Response(null, { status: 204 });
  };

  try {
    await worker.scheduled({ scheduledTime: 0 }, { GITHUB_TOKEN: "test-token" });
    assert.equal(
      request.url,
      "https://api.github.com/repos/Darkstar085-dev/odisha-epaper/actions/workflows/epaper.yml/dispatches",
    );
    assert.equal(request.options.method, "POST");
    assert.equal(request.options.headers.Authorization, "Bearer test-token");
    assert.deepEqual(JSON.parse(request.options.body), { ref: "main" });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("fails clearly when the GitHub token is missing", async () => {
  await assert.rejects(
    worker.scheduled({ scheduledTime: 0 }, {}),
    /GITHUB_TOKEN secret is not configured/,
  );
});

test("fails when GitHub rejects the workflow dispatch", async () => {
  globalThis.fetch = async () => new Response("Forbidden", { status: 403 });

  try {
    await assert.rejects(
      worker.scheduled({ scheduledTime: 0 }, { GITHUB_TOKEN: "test-token" }),
      /HTTP 403/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

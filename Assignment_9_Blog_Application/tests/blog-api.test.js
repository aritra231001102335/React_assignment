import assert from "node:assert/strict";
import { test } from "node:test";
import blogsHandler from "../api/blogs.js";
import blogByIdHandler from "../api/blogs/[id].js";

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
    end() {
      return this;
    },
  };
}

function setSupabaseEnvironment(context, key = "test-service-key") {
  const originalUrl = process.env.SUPABASE_URL;
  const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = key;

  context.after(() => {
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
  });
}

test("GET /api/blogs maps database rows to the app's blog shape", async (context) => {
  const originalFetch = globalThis.fetch;
  let requestedUrl;
  let requestOptions;

  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  setSupabaseEnvironment(context, "sb_secret_test");
  globalThis.fetch = async (url, options) => {
    requestedUrl = new URL(url);
    requestOptions = options;
    return {
      ok: true,
      text: async () => JSON.stringify([{
        id: "blog-id",
        title: "Test post",
        author: "Test author",
        content: "Test content",
        image: "",
        video: "",
        category: "Technology",
        created_at: "2026-01-01T00:00:00.000Z",
        updated_at: null,
      }]),
    };
  };

  const response = createResponse();
  await blogsHandler({ method: "GET" }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(requestedUrl.pathname, "/rest/v1/blogs");
  assert.equal(requestedUrl.searchParams.get("order"), "created_at.desc");
  assert.equal(requestOptions.headers.apikey, "sb_secret_test");
  assert.equal(requestOptions.headers.Authorization, undefined);
  assert.deepEqual(response.payload[0], {
    id: "blog-id",
    title: "Test post",
    author: "Test author",
    content: "Test content",
    image: "",
    video: "",
    category: "Technology",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
});

test("POST /api/blogs rejects content over 1000 words", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = async () => {
    assert.fail("Invalid blog data must not be sent to Supabase.");
  };

  const response = createResponse();
  await blogsHandler({
    method: "POST",
    body: { title: "Title", author: "Author", content: "word ".repeat(1001) },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(response.payload.error, "Blog content cannot exceed 1000 words.");
});

test("POST /api/blogs persists a valid blog and returns its database ID", async (context) => {
  const originalFetch = globalThis.fetch;
  let requestOptions;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  setSupabaseEnvironment(context);
  globalThis.fetch = async (_url, options) => {
    requestOptions = options;
    return {
      ok: true,
      text: async () => JSON.stringify([{
        id: "created-id",
        title: "New story",
        author: "Writer",
        content: "Story body",
        image: "",
        video: "",
        category: "Technology",
        created_at: "2026-01-02T00:00:00.000Z",
      }]),
    };
  };

  const response = createResponse();
  await blogsHandler({
    method: "POST",
    body: { title: "New story", author: "Writer", content: "Story body" },
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.payload.id, "created-id");
  assert.equal(requestOptions.headers.Authorization, "Bearer test-service-key");
  assert.equal(JSON.parse(requestOptions.body).title, "New story");
});

test("PUT /api/blogs/:id updates a blog by its database ID", async (context) => {
  const originalFetch = globalThis.fetch;
  let requestedUrl;
  let requestOptions;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  setSupabaseEnvironment(context);
  globalThis.fetch = async (url, options) => {
    requestedUrl = new URL(url);
    requestOptions = options;
    return {
      ok: true,
      text: async () => JSON.stringify([{
        id: "existing-id",
        title: "Edited story",
        author: "Writer",
        content: "Updated body",
        image: "",
        video: "",
        category: "Technology",
        created_at: "2026-01-02T00:00:00.000Z",
        updated_at: "2026-01-03T00:00:00.000Z",
      }]),
    };
  };

  const response = createResponse();
  await blogByIdHandler({
    method: "PUT",
    query: { id: "existing-id" },
    body: { title: "Edited story", author: "Writer", content: "Updated body" },
  }, response);

  assert.equal(response.statusCode, 200);
  assert.equal(requestOptions.method, "PATCH");
  assert.equal(requestedUrl.searchParams.get("id"), "eq.existing-id");
  assert.equal(response.payload.updatedAt, "2026-01-03T00:00:00.000Z");
});

test("DELETE /api/blogs/:id removes an existing blog", async (context) => {
  const originalFetch = globalThis.fetch;
  let requestOptions;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  setSupabaseEnvironment(context);
  globalThis.fetch = async (_url, options) => {
    requestOptions = options;
    return {
      ok: true,
      text: async () => JSON.stringify([{ id: "existing-id" }]),
    };
  };

  const response = createResponse();
  await blogByIdHandler({
    method: "DELETE",
    query: { id: "existing-id" },
  }, response);

  assert.equal(response.statusCode, 204);
  assert.equal(requestOptions.method, "DELETE");
});

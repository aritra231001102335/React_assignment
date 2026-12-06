export class BlogInputError extends Error {}

export function sendJson(response, status, payload) {
  return response.status(status).json(payload);
}

export function normalizeBlogInput(input) {
  if (typeof input === "string") {
    try {
      input = JSON.parse(input);
    } catch {
      throw new BlogInputError("Request body must be valid JSON.");
    }
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new BlogInputError("Request body must be a blog object.");
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const author = typeof input.author === "string" ? input.author.trim() : "";
  const content = typeof input.content === "string" ? input.content.trim() : "";
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  if (!title || !author || !content) {
    throw new BlogInputError("Title, author, and content are required.");
  }
  if (wordCount > 1000) {
    throw new BlogInputError("Blog content cannot exceed 1000 words.");
  }

  return {
    title,
    author,
    content,
    image: typeof input.image === "string" ? input.image.trim() : "",
    video: typeof input.video === "string" ? input.video.trim() : "",
    category: typeof input.category === "string" && input.category.trim()
      ? input.category.trim()
      : "Technology",
  };
}

export function toBlog(row) {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    content: row.content,
    image: row.image || "",
    video: row.video || "",
    category: row.category || "Technology",
    createdAt: row.created_at,
    ...(row.updated_at ? { updatedAt: row.updated_at } : {}),
  };
}

export async function requestBlogs({ method = "GET", query = {}, body, prefer } = {}) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured.");
  }

  const endpoint = new URL("/rest/v1/blogs", supabaseUrl);
  for (const [key, value] of Object.entries(query)) {
    endpoint.searchParams.set(key, value);
  }

  const headers = {
    apikey: serviceRoleKey,
    "Content-Type": "application/json",
  };
  if (!serviceRoleKey.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${serviceRoleKey}`;
  }
  if (prefer) headers.Prefer = prefer;

  const response = await fetch(endpoint, {
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(`Supabase request failed with status ${response.status}.`);
  }

  return responseText ? JSON.parse(responseText) : null;
}

export function sendApiError(response, error) {
  console.error("Blog API request failed:", error);
  return sendJson(response, 500, { error: "The blog service could not complete the request." });
}

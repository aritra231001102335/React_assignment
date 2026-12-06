import {
  BlogInputError,
  normalizeBlogInput,
  requestBlogs,
  sendApiError,
  sendJson,
  toBlog,
} from "../../lib/blog-api.js";

function getBlogId(request) {
  const id = request.query?.id;
  return Array.isArray(id) ? id[0] : id;
}

export default async function handler(request, response) {
  const id = getBlogId(request);
  if (!id) {
    return sendJson(response, 400, { error: "A blog ID is required." });
  }

  if (request.method === "PUT") {
    let blog;
    try {
      blog = normalizeBlogInput(request.body);
    } catch (error) {
      if (error instanceof BlogInputError) {
        return sendJson(response, 400, { error: error.message });
      }
      return sendApiError(response, error);
    }

    try {
      const updated = await requestBlogs({
        method: "PATCH",
        query: { id: `eq.${id}`, select: "*" },
        body: { ...blog, updated_at: new Date().toISOString() },
        prefer: "return=representation",
      });
      if (!updated.length) {
        return sendJson(response, 404, { error: "Blog not found." });
      }
      return sendJson(response, 200, toBlog(updated[0]));
    } catch (error) {
      return sendApiError(response, error);
    }
  }

  if (request.method === "DELETE") {
    try {
      const deleted = await requestBlogs({
        method: "DELETE",
        query: { id: `eq.${id}`, select: "id" },
        prefer: "return=representation",
      });
      if (!deleted.length) {
        return sendJson(response, 404, { error: "Blog not found." });
      }
      return response.status(204).end();
    } catch (error) {
      return sendApiError(response, error);
    }
  }

  response.setHeader("Allow", "PUT, DELETE");
  return sendJson(response, 405, { error: "Method not allowed." });
}

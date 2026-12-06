import {
  BlogInputError,
  normalizeBlogInput,
  requestBlogs,
  sendApiError,
  sendJson,
  toBlog,
} from "../lib/blog-api.js";

export default async function handler(request, response) {
  if (request.method === "GET") {
    try {
      const blogs = await requestBlogs({
        query: { select: "*", order: "created_at.desc" },
      });
      return sendJson(response, 200, blogs.map(toBlog));
    } catch (error) {
      return sendApiError(response, error);
    }
  }

  if (request.method === "POST") {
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
      const created = await requestBlogs({
        method: "POST",
        query: { select: "*" },
        body: blog,
        prefer: "return=representation",
      });
      return sendJson(response, 201, toBlog(created[0]));
    } catch (error) {
      return sendApiError(response, error);
    }
  }

  response.setHeader("Allow", "GET, POST");
  return sendJson(response, 405, { error: "Method not allowed." });
}

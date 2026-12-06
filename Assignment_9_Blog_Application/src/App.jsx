import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = import.meta.env.VITE_BLOG_API_URL
  || (import.meta.env.DEV ? "http://localhost:3001/blogs" : "/api/blogs");
const emptyPost = { title: "", author: "", content: "", image: "", video: "", category: "Technology" };

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(emptyPost);

  async function loadBlogs() {
    try {
      setLoading(true);
      setError("");
      const { data } = await axios.get(API);
      setBlogs(data);
    } catch {
      setError(import.meta.env.DEV
        ? "Could not load blogs. Make sure JSON Server is running on port 3001."
        : "Could not load blogs. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadBlogs(); }, []);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? blogs.filter((blog) => `${blog.title} ${blog.author} ${blog.content} ${blog.category}`.toLowerCase().includes(term)) : blogs;
  }, [blogs, search]);

  function openEditor(blog = null) {
    setEditing(blog);
    setForm(blog ? { ...blog } : emptyPost);
    setEditorOpen(true);
  }

  function closeEditor() {
    setEditorOpen(false);
    setEditing(null);
  }

  async function savePost(event) {
    event.preventDefault();
    const words = form.content.trim().split(/\s+/).filter(Boolean);
    if (!form.title.trim() || !form.author.trim() || !form.content.trim()) return setError("Title, author, and content are required.");
    if (words.length > 1000) return setError("Blog content cannot exceed 1000 words.");
    try {
      setError("");
      if (editing) {
        const { data } = await axios.put(`${API}/${editing.id}`, { ...form, updatedAt: new Date().toISOString() });
        setBlogs((items) => items.map((item) => item.id === editing.id ? data : item));
        setSelected(data);
      } else {
        const { data } = await axios.post(API, { ...form, createdAt: new Date().toISOString() });
        setBlogs((items) => [data, ...items]);
      }
      closeEditor();
      setForm(emptyPost);
    } catch {
      setError("Could not save the blog. Please try again.");
    }
  }

  async function deletePost(id) {
    if (!window.confirm("Delete this blog post?")) return;
    try {
      await axios.delete(`${API}/${id}`);
      setBlogs((items) => items.filter((item) => item.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch {
      setError("Could not delete the blog.");
    }
  }

  const wordCount = form.content.trim().split(/\s+/).filter(Boolean).length;

  return (
    <main className="blog-app">
      <nav className="blog-nav">
        <button className="brand" onClick={() => setSelected(null)}><span>Ink</span>Journal</button>
        <label className="search-box"><b>⌕</b><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search stories"/></label>
        <button className="new-post" onClick={() => openEditor()}>+ New post</button>
      </nav>

      {error && <div className="notice" role="alert">{error}</div>}
      {loading ? <div className="loader"><span/><p>Loading stories...</p></div> : (
        selected ? (
          <article className="reader">
            <button className="back" onClick={() => setSelected(null)}>← Back to stories</button>
            {selected.image && <img className="reader-image" src={selected.image} alt="" />}
            <div className="reader-meta"><span>{selected.category}</span><time>{selected.createdAt ? new Date(selected.createdAt).toLocaleDateString() : "Recently"}</time></div>
            <h1>{selected.title}</h1>
            <p className="byline">By {selected.author}</p>
            <p className="reader-content">{selected.content}</p>
            {selected.video && <a className="video-link" href={selected.video} target="_blank" rel="noreferrer">Watch related video ↗</a>}
            <div className="reader-actions"><button onClick={() => openEditor(selected)}>Edit story</button><button className="danger" onClick={() => deletePost(selected.id)}>Delete story</button></div>
          </article>
        ) : (
          <section className="blog-feed">
            <header><p>THE DAILY EDIT</p><h1>Ideas worth <em>sharing.</em></h1></header>
            {visible.length ? <div className="post-grid">
              {visible.map((blog, index) => (
                <article className={index === 0 ? "featured" : ""} key={blog.id}>
                  {blog.image && <button className="image-button" onClick={() => setSelected(blog)}><img src={blog.image} alt="" /></button>}
                  <div className="post-copy">
                    <div className="post-meta"><span>{blog.category}</span><time>{blog.createdAt ? new Date(blog.createdAt).toLocaleDateString() : "Recently"}</time></div>
                    <button className="post-title" onClick={() => setSelected(blog)}><h2>{blog.title}</h2></button>
                    <p>{blog.content}</p>
                    <div className="post-footer"><small>By {blog.author}</small><div><button onClick={() => openEditor(blog)}>Edit</button><button onClick={() => deletePost(blog.id)}>Delete</button></div></div>
                  </div>
                </article>
              ))}
            </div> : <div className="no-blogs"><h2>No blogs available</h2><p>Start a new story or try a different search.</p><button onClick={() => openEditor()}>Write a blog</button></div>}
          </section>
        )
      )}

      {editorOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && closeEditor()}>
          <form className="editor" onSubmit={savePost}>
            <div className="editor-heading"><div><p>BLOG EDITOR</p><h2>{editing ? "Edit story" : "Create a story"}</h2></div><button type="button" onClick={closeEditor}>×</button></div>
            <div className="editor-row"><label>Title<input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="Story title"/></label><label>Author<input value={form.author} onChange={(e) => setForm({...form, author: e.target.value})} placeholder="Your name"/></label></div>
            <div className="editor-row"><label>Category<select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>{["Technology","Lifestyle","Culture","Business","Travel"].map((name) => <option key={name}>{name}</option>)}</select></label><label>Image URL<input value={form.image} onChange={(e) => setForm({...form, image: e.target.value})} placeholder="https://..."/></label></div>
            <label>Video URL<input value={form.video} onChange={(e) => setForm({...form, video: e.target.value})} placeholder="Optional video link"/></label>
            <label>Content<textarea value={form.content} onChange={(e) => setForm({...form, content: e.target.value})} placeholder="Write your story..." rows="10"/></label>
            <div className="word-count"><span className={wordCount > 1000 ? "over" : ""}>{wordCount} / 1000 words</span><button type="submit">{editing ? "Save changes" : "Publish story"}</button></div>
          </form>
        </div>
      )}
    </main>
  );
}

import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import {
  clearToken,
  createPost,
  fetchAuthorPosts,
  getToken,
} from "./api";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getToken()));
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadPosts() {
    try {
      const data = await fetchAuthorPosts();
      setPosts(data.posts || []);
    } catch (err) {
      if (err.message.toLowerCase().includes("token")) {
        clearToken();
        setIsAuthenticated(false);
      } else {
        setStatusMsg(err.message);
      }
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      loadPosts();
    }
  }, [isAuthenticated]);

  async function handleCreatePost(e) {
    e.preventDefault();
    setStatusMsg("");

    try {
      await createPost({ title, content, published });
      setTitle("");
      setContent("");
      setPublished(false);
      setStatusMsg("Post saved.");
      await loadPosts();
    } catch (err) {
      setStatusMsg(err.message);
    }
  }

  function handleLogout() {
    clearToken();
    setIsAuthenticated(false);
    setPosts([]);
  }

  if (!isAuthenticated) {
    return <LoginForm onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <main>
      <header>
        <h1>Blog Author Studio</h1>
        <button type="button" onClick={handleLogout}>
          Log Out
        </button>
      </header>

      <section>
        <h2>New Post</h2>
        {statusMsg && <p>{statusMsg}</p>}
        <form onSubmit={handleCreatePost}>
          <div>
            <label htmlFor="post-title">Title</label>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="post-content">Content</label>
            <textarea
              id="post-content"
              rows={6}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <label>
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            Publish immediately
          </label>

          <div>
            <button type="submit">Save Post</button>
          </div>
        </form>
      </section>

      <section>
        <h2>Posts & Drafts ({posts.length})</h2>
        <ul>
          {posts.map((post) => (
            <li key={post.id}>
              <strong>{post.title}</strong> — {post.published ? "Published" : "Draft"}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

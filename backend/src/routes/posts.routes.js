import { Router } from "express";
import jwt from "jsonwebtoken";
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} from "../models/post.model.js";

const router = Router();

function requireAuthor(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid token" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "AUTHOR") {
      return res.status(403).json({ error: "Author role required" });
    }
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// GET /posts (published only by default; ?includeDrafts=true for author)
router.get("/", async (req, res, next) => {
  try {
    const includeDrafts = req.query.includeDrafts === "true";
    const posts = await getAllPosts({ includeDrafts });
    res.json({ posts });
  } catch (err) {
    next(err);
  }
});

// GET /posts/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const includeDraft = req.query.includeDraft === "true";
    const post = await getPostById(id, { includeDraft });
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    res.json({ post });
  } catch (err) {
    next(err);
  }
});

// POST /posts (protected)
router.post("/", requireAuthor, async (req, res, next) => {
  try {
    const { title, content, published } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: "title and content are required" });
    }

    const post = await createPost({
      title,
      content,
      published,
      authorId: req.user.userId,
    });
    res.status(201).json({ post });
  } catch (err) {
    next(err);
  }
});

// PUT /posts/:id (protected)
router.put("/:id", requireAuthor, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const { title, content, published } = req.body;
    const data = {};
    if (title !== undefined) data.title = title.trim();
    if (content !== undefined) data.content = content.trim();
    if (published !== undefined) data.published = Boolean(published);

    const post = await updatePost(id, data);
    res.json({ post });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Post not found" });
    }
    next(err);
  }
});

// DELETE /posts/:id (protected)
router.delete("/:id", requireAuthor, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    await deletePost(id);
    res.status(204).send();
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Post not found" });
    }
    next(err);
  }
});

export default router;

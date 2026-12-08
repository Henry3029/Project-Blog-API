import { Router } from "express";
import jwt from "jsonwebtoken";
import { getPostById } from "../models/post.model.js";
import { createComment, deleteComment } from "../models/comment.model.js";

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

// POST /posts/:id/comments (public)
router.post("/posts/:id/comments", async (req, res, next) => {
  try {
    const postId = Number(req.params.id);
    const { body, guestName, guestEmail } = req.body;

    if (!Number.isInteger(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    if (!body || !guestName) {
      return res.status(400).json({ error: "guestName and body are required" });
    }

    const post = await getPostById(postId, { includeDraft: false });
    if (!post) {
      return res.status(404).json({ error: "Published post not found" });
    }

    const comment = await createComment({ postId, body, guestName, guestEmail });
    res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
});

// DELETE /comments/:commentId (protected)
router.delete("/comments/:commentId", requireAuthor, async (req, res, next) => {
  try {
    const commentId = Number(req.params.commentId);
    if (!Number.isInteger(commentId)) {
      return res.status(400).json({ error: "Invalid comment ID" });
    }

    await deleteComment(commentId);
    res.status(204).send();
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Comment not found" });
    }
    next(err);
  }
});

export default router;

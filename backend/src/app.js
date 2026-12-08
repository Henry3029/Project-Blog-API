import dotenv from 'config';
import express from 'express';
import cors from 'cors';

import authRoutes from "./routes/auth.routes.js";
import commentsRoutes from "./routes/comments.route.js";
import postRoutes from "./routes/post.routes.js";




const app = express();
const PORT = process.env.PORT || 3000;

// 1. Global middleware
app.use(cors());
app.use(express.json());

// 2. Routes
app.use("/auth", authRoutes);
app.use("/", commentsRoutes);
app.use("/post", postRoutes);

// 3. 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// 3. Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
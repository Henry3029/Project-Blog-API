import prisma from "../db.js";

function toSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function getAllPosts({ includeDrafts = false } = {}) {
  return prisma.post.findMany({
    where: includeDrafts ? {} : { published: true },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true } },
      _count: { select: { comments: true } },
    },
  });
}

export async function getPostById(id, { includeDraft = false } = {}) {
  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          body: true,
          guestName: true,
          createdAt: true,
        },
      },
    },
  });

  if (!post) return null;
  if (!includeDraft && !post.published) return null;
  return post;
}

export async function createPost({ title, content, published = false, authorId }) {
  const baseSlug = toSlug(title) || `post-${Date.now()}`;
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  return prisma.post.create({
    data: {
      title: title.trim(),
      slug,
      content: content.trim(),
      published: Boolean(published),
      authorId,
    },
  });
}

export async function updatePost(id, data) {
  return prisma.post.update({
    where: { id },
    data,
  });
}

export async function deletePost(id) {
  return prisma.post.delete({
    where: { id },
  });
}

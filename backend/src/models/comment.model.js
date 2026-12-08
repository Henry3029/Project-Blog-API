import prisma from "../db.js";

export async function createComment({ postId, body, guestName, guestEmail }) {
  return prisma.comment.create({
    data: {
      postId,
      body: body.trim(),
      guestName: guestName.trim(),
      guestEmail: guestEmail ? guestEmail.trim() : null,
    },
    select: {
      id: true,
      postId: true,
      body: true,
      guestName: true,
      createdAt: true,
    },
  });
}

export async function deleteComment(commentId) {
  return prisma.comment.delete({
    where: { id: commentId },
  });
}

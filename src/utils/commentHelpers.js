// Các hàm đệ quy hỗ trợ cây bình luận nhiều cấp

// Đếm tổng số bình luận (tính cả phản hồi con)
export function countAllComments(comments = []) {
  return comments.reduce(
    (tong, item) => tong + 1 + countAllComments(item.replies || []),
    0
  );
}

// Bật/tắt/đổi cảm xúc cho bình luận theo targetId (cập nhật bất biến)
export function reactInCommentTree(comments, targetId, reactionId = 'like') {
  return comments.map((comment) => {
    if (comment.id === targetId) {
      return {
        ...comment,
        liked: !(comment.userReaction === reactionId || (!comment.userReaction && comment.liked && reactionId === 'like')),
        userReaction: comment.userReaction === reactionId || (!comment.userReaction && comment.liked && reactionId === 'like') ? null : reactionId,
        likes: comment.likes + (comment.userReaction || comment.liked ? (comment.userReaction === reactionId || (!comment.userReaction && reactionId === 'like') ? -1 : 0) : 1),
      };
    }

    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: reactInCommentTree(comment.replies, targetId, reactionId),
      };
    }

    return comment;
  });
}

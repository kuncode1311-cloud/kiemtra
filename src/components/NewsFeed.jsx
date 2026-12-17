import PostCard from './PostCard';

// Component danh sách bài viết (News Feed) chuẩn Buổi 5
function NewsFeed({ posts, onLike, onLikeComment, onAddComment, onDeletePost }) {
  if (posts.length === 0) {
    return (
      <section className="fb-feed-empty">
        <h3>Không tìm thấy bài viết phù hợp</h3>
        <p>Thử nhập từ khóa khác để tìm kiếm nhé.</p>
      </section>
    );
  }

  return (
    <section className="fb-newsfeed" aria-label="Bảng tin">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onLike={onLike}
          onLikeComment={onLikeComment}
          onAddComment={onAddComment}
          onDeletePost={onDeletePost}
        />
      ))}
    </section>
  );
}

export default NewsFeed;

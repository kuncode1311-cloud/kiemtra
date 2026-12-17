import { useEffect, useState } from 'react';
import { ArrowUp, Eye, EyeOff } from 'lucide-react';
import Header from './components/Header';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import StoryBar from './components/StoryBar';
import CreatePostBox from './components/CreatePostBox';
import NewsFeed from './components/NewsFeed';
import Footer from './components/Footer';
import { currentUser, initialPosts } from './data/posts';
import { countAllComments, reactInCommentTree } from './utils/commentHelpers';

// Khóa lưu danh sách bài viết trong localStorage
const STORAGE_KEY = 'kiemtra_social_posts_v1';

// Đọc bài viết từ localStorage, nếu chưa có hoặc lỗi thì dùng 5 bài mẫu
function layBaiVietTuStorage() {
  try {
    const duLieuLuu = localStorage.getItem(STORAGE_KEY);
    if (!duLieuLuu) return initialPosts;
    const danhSach = JSON.parse(duLieuLuu);
    return Array.isArray(danhSach)
      ? danhSach
      : initialPosts;
  } catch {
    return initialPosts;
  }
}

function App() {
  // State chính: danh sách bài viết, ẩn/hiện bảng tin, từ khóa tìm kiếm
  const [posts, setPosts] = useState(layBaiVietTuStorage);
  const [showFeed, setShowFeed] = useState(true);
  const [tuKhoa, setTuKhoa] = useState('');

  // State cuộn trang: thanh tiến trình (0 → 1) và nút lên đầu trang (> 380px)
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hienLenDau, setHienLenDau] = useState(false);

  // Đồng bộ tiêu đề tab trình duyệt bằng useEffect theo số lượng bài viết
  useEffect(() => {
    document.title = `Trikun Social - ${posts.length} bài viết`;
  }, [posts.length]);

  // Tự động lưu posts vào localStorage mỗi khi thay đổi
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }, [posts]);

  // Theo dõi vị trí cuộn trang để cập nhật thanh tiến trình mượt
  useEffect(() => {
    function khiCuonTrang() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const tiLe = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;

      setScrollProgress(tiLe);
      setHienLenDau(scrollTop > 380);
    }

    window.addEventListener('scroll', khiCuonTrang, { passive: true });
    khiCuonTrang();
    return () => window.removeEventListener('scroll', khiCuonTrang);
  }, []);

  // Thả/bỏ/đổi cảm xúc bài viết (chưa có → +1 | bấm lại → -1 | đổi loại khác → giữ nguyên)
  function handleLike(id, reactionId = 'like') {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === id
          ? {
              ...post,
              likes: post.likes + (post.userReaction || post.liked ? (post.userReaction === reactionId || (!post.userReaction && reactionId === 'like') ? -1 : 0) : 1),
              liked: !(post.userReaction === reactionId || (!post.userReaction && post.liked && reactionId === 'like')),
              userReaction: post.userReaction === reactionId || (!post.userReaction && post.liked && reactionId === 'like') ? null : reactionId,
            }
          : post
      )
    );
  }

  // Thả/bỏ/đổi cảm xúc cho bình luận (đệ quy qua reactInCommentTree)
  function handleLikeComment(postId, commentId, reactionId) {
    setPosts((prevPosts) =>
      prevPosts.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: reactInCommentTree(
                post.comments,
                commentId,
                reactionId
              ),
            }
          : post
      )
    );
  }

  // Thêm bài mới lên đầu danh sách (trả về false nếu localStorage đầy)
  function handleCreatePost(content, image) {
    const post = { id: crypto.randomUUID(), author: currentUser.name, avatar: currentUser.avatar,
      time: 'Vừa xong', privacy: 'public', content, images: image ? [image] : [],
      likes: 0, liked: false, comments: [], isOwn: true };
    const updatedPosts = [post, ...posts];
    // Chỉ hoàn tất đăng bài khi trình duyệt lưu được dữ liệu.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPosts));
    } catch {
      return false;
    }
    setPosts(updatedPosts);
    setShowFeed(true);
    setTuKhoa('');
    return true;
  }

  // Thêm bình luận mới vào cuối danh sách bình luận của bài postId
  function handleAddComment(postId, content) {
    const comment = { id: crypto.randomUUID(), author: currentUser.name, avatar: currentUser.avatar,
      content, time: 'Vừa xong', likes: 0, liked: false, replies: [] };
    setPosts((prev) => prev.map((post) => post.id === postId
      ? { ...post, comments: [...post.comments, comment] } : post));
  }

  // Xóa bài viết sau khi xác nhận
  function handleDeletePost(id) {
    if (window.confirm('Bạn có chắc muốn xóa bài viết này?')) {
      setPosts((prev) => prev.filter((post) => post.id !== id));
    }
  }

  // Lọc bài viết theo tên tác giả hoặc nội dung
  const danhSachHienThi = posts.filter((post) => {
    const kw = tuKhoa.trim().toLowerCase();
    if (!kw) return true;
    return (
      post.author.toLowerCase().includes(kw) ||
      post.content.toLowerCase().includes(kw)
    );
  });

  // Tổng lượt thích và tổng bình luận cho LeftSidebar
  const tongLuotThich = posts.reduce((tong, post) => tong + post.likes, 0);
  const tongBinhLuan = posts.reduce(
    (tong, post) => tong + countAllComments(post.comments),
    0
  );

  return (
    <div id="top" className="tk-app">
      <Header
        tuKhoa={tuKhoa}
        onDoiTuKhoa={setTuKhoa}
        scrollProgress={scrollProgress}
      />

      <div className="tk-layout">
        <LeftSidebar
          tongBaiViet={posts.length}
          tongLuotThich={tongLuotThich}
          tongBinhLuan={tongBinhLuan}
        />

        <main className="tk-main">
          {/* Dải khoảnh khắc nổi bật */}
          <StoryBar />

          {/* Hộp đăng bài mới */}
          <CreatePostBox onCreatePost={handleCreatePost} />

          {/* Thanh tiêu đề bảng tin + nút Ẩn / Hiện bảng tin */}
          <div className="tk-feed-toolbar">
            <div className="tk-feed-title-wrap">
              <span className={`tk-status-dot ${showFeed ? 'on' : 'off'}`} />
              <div>
                <strong>Bảng tin Trikun ({danhSachHienThi.length} bài viết)</strong>
                <span>
                  {showFeed
                    ? 'Đang hiển thị các bài viết mới nhất'
                    : 'Bảng tin hiện đang tạm ẩn'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className={`tk-toggle-feed-btn ${showFeed ? '' : 'is-hidden'}`}
              onClick={() => setShowFeed((prev) => !prev)}
            >
              {showFeed ? <EyeOff size={16} /> : <Eye size={16} />}
              <span>{showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}</span>
            </button>
          </div>

          {/* Ẩn / hiện bảng tin theo state showFeed */}
          {showFeed ? (
            <NewsFeed
              posts={danhSachHienThi}
              onLike={handleLike}
              onLikeComment={handleLikeComment}
              onAddComment={handleAddComment}
              onDeletePost={handleDeletePost}
            />
          ) : (
            <div className="fb-unmounted-card">
              <EyeOff size={34} color="#0866ff" />
              <h3>Bảng tin đang tạm ẩn</h3>
              <p>
                Nhấn nút bên dưới để mở lại và xem các bài viết mới nhất từ bạn
                bè nhé.
              </p>
              <button
                type="button"
                className="tk-primary-btn"
                onClick={() => setShowFeed(true)}
              >
                Hiện bảng tin
              </button>
            </div>
          )}

          <div className="tk-mobile-footer">
            <Footer />
          </div>
        </main>

        <RightSidebar />
      </div>

      {/* Nút cuộn mượt lên đầu trang */}
      <button
        type="button"
        className={`tk-back-to-top ${hienLenDau ? 'is-shown' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Cuộn lên đầu trang"
        title="Lên đầu trang"
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
}

export default App;

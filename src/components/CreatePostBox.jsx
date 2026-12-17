import { useRef, useState } from 'react';
import { PenLine } from 'lucide-react';
import { currentUser } from '../data/posts';

const MAX_IMAGE_SIZE = 1024 * 1024; // 1 MB, phù hợp với bộ nhớ trình duyệt

// Hộp đăng bài mới (nhập chữ + chọn ảnh từ máy hoặc dán link ảnh)
function CreatePostBox({ onCreatePost }) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const fileInput = useRef(null);
  const readId = useRef(0);

  // Xóa ảnh đang chọn và trạng thái lỗi
  function clearImage() {
    readId.current += 1;
    setImage('');
    setImageUrl('');
    setError('');
    setPreviewError(false);
    setLoading(false);
    if (fileInput.current) fileInput.current.value = '';
  }

  // Chọn ảnh từ máy (kiểm tra định dạng ảnh và <= 1 MB)
  function chooseFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    clearImage();
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn một tệp ảnh.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Ảnh tối đa 1 MB. Hãy chọn ảnh nhỏ hơn để lưu trong trình duyệt.');
      return;
    }
    // Đổi ảnh thành chuỗi để có thể lưu cùng bài viết trong localStorage.
    const id = readId.current;
    const reader = new FileReader();
    setLoading(true);
    reader.onload = () => {
      if (id !== readId.current) return;
      setImage(reader.result);
      setLoading(false);
    };
    reader.onerror = () => {
      if (id !== readId.current) return;
      setError('Không đọc được ảnh. Vui lòng chọn lại.');
      setLoading(false);
    };
    reader.readAsDataURL(file);
  }

  // Dán link ảnh (kiểm tra http:// hoặc https://)
  function changeUrl(value) {
    clearImage();
    setImageUrl(value);
    const url = value.trim();
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
      setImage(url);
    } catch {
      setError('Hãy nhập đường dẫn ảnh bắt đầu bằng http:// hoặc https://.');
    }
  }

  // Gửi bài lên App nếu hợp lệ, rồi xóa trắng và đóng form
  function submit(event) {
    event.preventDefault();
    if ((!content.trim() && !image) || error || previewError || loading) return;
    if (!onCreatePost(content.trim(), image)) {
      setError('Không đủ bộ nhớ để lưu bài. Hãy xóa bớt bài hoặc chọn ảnh nhỏ hơn.');
      return;
    }
    setContent('');
    clearImage();
    setOpen(false);
  }

  return (
    <div className="tk-composer-wrap">
      <div className="tk-composer-bar">
        <img src={currentUser.avatar} alt={currentUser.name} className="fb-post-avatar" />
        <button type="button" className="tk-composer-input-btn" onClick={() => setOpen(true)}>Trí ơi, bạn đang nghĩ gì thế?</button>
        <button type="button" className="tk-composer-cta" onClick={() => setOpen(!open)}><PenLine size={15} /><span>Viết bài</span></button>
      </div>
      {open && (
        <form className="tk-new-post-form" onSubmit={submit}>
          <label htmlFor="post-content">Chia sẻ với mọi người</label>
          <textarea id="post-content" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Hôm nay bạn muốn chia sẻ điều gì?" maxLength={2000} rows={3} autoFocus />
          <label htmlFor="post-file">Tải ảnh từ máy (tối đa 1 MB)</label>
          <input ref={fileInput} id="post-file" type="file" accept="image/*" onChange={chooseFile} />
          <label htmlFor="post-url">Hoặc dán link ảnh trên mạng</label>
          <input id="post-url" type="url" value={imageUrl} onChange={(event) => changeUrl(event.target.value)} placeholder="https://example.com/anh.jpg" />
          {loading && <p className="tk-image-note">Đang đọc ảnh...</p>}
          {image && <div className="tk-image-preview"><img src={image} alt="Ảnh xem trước" onLoad={() => setPreviewError(false)} onError={() => setPreviewError(true)} /><button type="button" onClick={clearImage}>Xóa ảnh</button></div>}
          {previewError && <p className="tk-image-error" role="alert">Không thể hiển thị ảnh. Hãy kiểm tra link ảnh trực tiếp hoặc chọn ảnh khác.</p>}
          {error && <p className="tk-image-error" role="alert">{error}</p>}
          <div className="tk-form-actions"><button type="button" onClick={() => setOpen(false)}>Đóng</button><button className="tk-primary-btn" type="submit" disabled={(!content.trim() && !image) || !!error || previewError || loading}>Đăng bài</button></div>
        </form>
      )}
    </div>
  );
}
export default CreatePostBox;

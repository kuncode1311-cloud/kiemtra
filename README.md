# Trikun Social - bản kiểm tra

Ứng dụng mạng xã hội demo viết bằng React và Vite, phát triển từ dự án `letters-social`.

## Chạy dự án

```bash
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal. Kiểm tra mã nguồn bằng `npm run lint` và tạo bản build bằng `npm run build`.

## Chức năng demo

- Xem, tìm kiếm và ẩn/hiện bảng tin.
- Đăng bài chữ hoặc ảnh: tải ảnh từ máy (tối đa 1 MB) hoặc dán đường dẫn ảnh trực tiếp; xóa bài do mình tạo.
- Viết bình luận; chọn, đổi hoặc bỏ cảm xúc trên bài viết và bình luận.
- Bài viết và tương tác được lưu trong `localStorage` của trình duyệt, nên vẫn còn sau khi tải lại trang.

Ảnh từ máy được lưu trong trình duyệt cùng bài viết; ảnh từ đường dẫn phụ thuộc vào trang cung cấp ảnh. Nếu bộ nhớ đầy, ứng dụng sẽ báo lỗi để bạn xóa bớt bài hoặc chọn ảnh nhỏ hơn.

Đây là bản frontend demo: dữ liệu chỉ nằm trên trình duyệt đang dùng, chưa có tài khoản, máy chủ hay đồng bộ giữa các thiết bị. Xóa dữ liệu trang trong trình duyệt sẽ xóa dữ liệu demo đã lưu.

## Cách giải thích code

- `src/App.jsx`: quản lý danh sách bài viết bằng `useState`, lưu bằng `useEffect`, xử lý thêm bài, xóa bài và bình luận.
- `src/components/CreatePostBox.jsx`: biểu mẫu tạo bài và kiểm tra nội dung trống.
- `src/components/NewsFeed.jsx` và `PostCard.jsx`: hiển thị danh sách, từng bài và ô bình luận thông qua props.
- `src/utils/commentHelpers.js`: đếm bình luận và cập nhật cảm xúc trong cây bình luận.
- `src/data/posts.js`: dữ liệu mẫu, thông tin người dùng và ảnh minh họa.

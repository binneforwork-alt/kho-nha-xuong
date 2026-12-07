# Kho thông tin nhà xưởng

Trang thông tin nhà xưởng cho Marketing. Dữ liệu lấy trực tiếp từ Google Sheets qua Apps Script, sửa Sheet là trang cập nhật.

- `index.html` + `cau-hinh.js`: trang công khai chạy trên GitHub Pages.
- `Code.gs`, `Index.html`: mã Apps Script (web app + API JSON cho trang công khai).
- `HUONG-DAN.md`: hướng dẫn cài Apps Script.

## Bật trang công khai (làm 1 lần)
1. Apps Script: dán `Code.gs` mới (giữ ID Sheet và ID thư mục Drive thật của bạn), rồi **Triển khai > Quản lý việc triển khai > bút chì > Phiên bản mới > Triển khai**. Link /exec giữ nguyên.
2. Sửa `cau-hinh.js`: dán link /exec vào `KHO_API_URL`.
3. GitHub: **Settings > Pages > Branch: main, thư mục / (root) > Save**. Sau 1–2 phút trang có ở `https://binneforwork-alt.github.io/kho-nha-xuong/`.

Trang công khai có nút mở Google Sheets (link trong `cau-hinh.js`). Sheet chỉ chia sẻ cho người được mời, nên người lạ bấm vào không mở được. Ai mở trang cũng đổi được trạng thái nhà xưởng nhưng bắt buộc nhập tên.

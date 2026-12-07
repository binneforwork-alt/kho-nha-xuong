> Nếu gặp lỗi "Cannot read properties of null (reading 'getSheetByName')": script được tạo riêng, không gắn với file Sheets. Bản Code.gs mới đã tự mở đúng file theo ID, chỉ cần dán lại Code.gs và triển khai phiên bản mới (xem cuối trang).

# Đưa giao diện "Kho thông tin nhà xưởng" lên web (khoảng 5 phút, làm 1 lần)

Giao diện đọc dữ liệu trực tiếp từ file Google Sheets "Kho thông tin nhà xưởng Việt Hương". Người xem chỉ cần link, không cần tài khoản Claude hay Google.

1. Mở file Google Sheets, vào menu **Tiện ích mở rộng > Apps Script**.
2. Trong file `Code.gs` có sẵn, xóa hết nội dung, dán toàn bộ nội dung file **Code.gs** đính kèm.
3. Bấm dấu **+** cạnh "Tệp" > **HTML**, đặt tên đúng là `Index` (không gõ .html). Xóa nội dung mẫu, dán toàn bộ file **Index.html** đính kèm.
4. Bấm biểu tượng **Lưu**.
5. Bấm **Triển khai > Tùy chọn triển khai mới**. Ở ô "Chọn loại", chọn **Ứng dụng web**.
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
6. Bấm **Triển khai**, rồi **Cấp quyền truy cập**, chọn tài khoản Google của anh/chị. Nếu Google báo "ứng dụng chưa được xác minh", bấm **Nâng cao > Đi tới ... (không an toàn)** rồi **Cho phép** (đây là script của chính anh/chị).
7. Sao chép **URL ứng dụng web** (dạng https://script.google.com/macros/s/.../exec) và gửi cho mọi người.

## Dùng hằng ngày
- Thêm hoặc sửa dữ liệu trong Google Sheets. Trên trang web bấm **Tải lại** là thấy ngay.
- Ảnh bìa: dán link file ảnh trên Google Drive vào cột "Link ảnh bìa". File (hoặc thư mục chứa nó) phải được chia sẻ "Bất kỳ ai có đường liên kết" thì ảnh mới hiện.
- Thêm cột thông số mới ở tab Nhà xưởng: trang web tự hiện thêm dòng đó, không cần sửa code.
- Nếu sau này sửa code: **Triển khai > Quản lý việc triển khai > biểu tượng bút chì > Phiên bản: Phiên bản mới > Triển khai**. Link giữ nguyên.

## Đổi trạng thái ngay trên trang web
- Mở một nhà xưởng, bấm Chưa cho thuê / Đang xây dựng / Đã cho thuê trong khung "Đổi trạng thái". Trang ghi thẳng vào cột Trạng thái trong Sheets, đồng thời cập nhật "Cập nhật lần cuối" và "Người cập nhật".
- Lần đầu chạy, Google sẽ hỏi cấp quyền sửa bảng tính: chọn Cho phép.
- Lưu ý: với "Người có quyền truy cập: Bất kỳ ai", ai có link trang web đều đổi được trạng thái. Lịch sử thay đổi xem trong Sheets: Tệp > Nhật ký phiên bản.

## Tiếng Trung (中文)
- Góc trên trang có nút **Tiếng Việt / 中文**. Trang nhớ lựa chọn của từng người.
- Chế độ 中文 dịch sẵn giao diện, trạng thái, tên kênh và các tên thông số thường gặp (diện tích, chiều cao, PCCC…).
- Nội dung do mọi người nhập (tên dự án, giá trị thông số, ghi chú) vẫn giữ nguyên tiếng Việt. Muốn có bản tiếng Trung cho cột nào, thêm một cột mới cùng tên kèm đuôi `(中文)` trong tab Nhà xưởng, ví dụ `Tên dự án / nhà xưởng (中文)`, `Ghi chú cho Marketing (中文)`, `Chiều cao nhà xưởng (中文)`. Ô nào có nội dung tiếng Trung sẽ hiện khi chọn 中文, ô trống thì hiện bản tiếng Việt.

## Cập nhật giao diện tự động (từ 02/12/2026)
- Code.gs mới lấy giao diện từ file `giao-dien.html` mới nhất trong thư mục Drive "Kho nhà xưởng - giao diện web (không xóa)". Claude cập nhật giao diện bằng cách tải file mới vào thư mục này, trang web đổi ngay, không cần dán lại hay triển khai lại.
- Không xóa hoặc đổi tên thư mục và file đó. Nếu thư mục bị mất, trang tự quay về dùng file Index trong Apps Script.
- Chỉ khi sửa phần xử lý dữ liệu (Code.gs) mới cần dán lại và triển khai phiên bản mới.

## Bắt buộc ghi tên người sửa và nhật ký chỉnh sửa (làm 1 lần)
1. Dán lại toàn bộ `Code.gs` mới vào Apps Script (giữ ID Sheet và ID thư mục Drive thật), bấm **Lưu**.
2. Ở thanh trên cùng, chọn hàm **caiDatNhatKy** trong danh sách hàm, bấm **Chạy**. Google hỏi quyền thì bấm **Cho phép**. Tab "Nhật ký chỉnh sửa" sẽ xuất hiện trong Sheet.
3. **Triển khai > Quản lý việc triển khai > bút chì > Phiên bản mới > Triển khai**. Link /exec giữ nguyên.

Sau đó:
- Sửa bất kỳ ô nào trong tab Nhà xưởng hoặc các tab KB: ô "Người cập nhật" của dòng đó tự xoá và tô đỏ, cột "Cập nhật lần cuối" tự ghi giờ. Gõ tên vào ô đỏ là xong.
- Đổi trạng thái trên trang web bắt buộc nhập tên.
- Mọi thay đổi được ghi vào tab "Nhật ký chỉnh sửa" (tab này bị khoá, chỉ script ghi).
- Trang web có thêm mục **Thông tin chung KCN** (đọc tab KB - Thông tin chung) và phần **Hồ sơ bán hàng** trong từng nhà xưởng (đọc tab KB - Hồ sơ sản phẩm).

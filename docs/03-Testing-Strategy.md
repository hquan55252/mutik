# Chiến lược Kiểm thử (Testing Strategy)

Đảm bảo ứng dụng không bị crash khi Spotify API thay đổi hoặc logic tính điểm bị sai.

## 1. Unit Testing (Kiểm thử Mức Đơn vị)
* **Công cụ:** Jest
* **Phạm vi áp dụng:**
  - Các hàm tiện ích (Utils): Hàm tính toán thời gian buổi trong ngày (Sáng/Tối).
  - Hàm tính điểm thuật toán: Đảm bảo truyền vào hành động "Thả tim" thì hàm trả về `+4` điểm.
  - Hàm format dữ liệu từ Spotify API trước khi trả về Client.

## 2. Integration Testing (Kiểm thử Tích hợp)
* **Công cụ:** React Testing Library
* **Phạm vi áp dụng:**
  - Đảm bảo Component `<SwipeFeed />` gọi đúng API lấy danh sách bài hát và render ra màn hình.
  - Đảm bảo khi bấm nút "Thả tim", Component gọi đúng API POST lưu dữ liệu.

## 3. End-to-End Testing (Kiểm thử Toàn trình)
* **Công cụ:** Cypress hoặc Playwright
* **Phạm vi áp dụng:** Mô phỏng luồng người dùng thực tế.
  - Login Spotify -> Hoàn thành Onboarding -> Lướt 3 bài hát -> Bấm "Nghe full bài" và kiểm tra xem có mở tab mới đúng link Spotify không.
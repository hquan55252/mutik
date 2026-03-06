# Kế hoạch & Giai đoạn Phát triển (Project Phases)

Dự án Web App Lướt Nhạc (Next.js + MongoDB + Spotify API) được chia thành 3 giai đoạn chính để đảm bảo tiến độ và chất lượng.

## Phase 1: MVP (Minimum Viable Product) - Cốt lõi
* **Mục tiêu:** Xây dựng khung ứng dụng cơ bản, lướt được nhạc.
* **Nhiệm vụ:**
  - Khởi tạo project Next.js và kết nối MongoDB (`lib/mongodb.js`).
  - Tích hợp NextAuth.js để đăng nhập bằng tài khoản Spotify.
  - Xây dựng UI vuốt dọc (Swipe) cơ bản dùng Framer Motion.
  - Lấy `preview_url` (30s) từ Spotify API và phát nhạc bằng thẻ `<audio>`.
  - Tự động bỏ qua các bài hát `preview_url === null`.

## Phase 2: Onboarding & Thu thập Dữ liệu (Data Collection)
* **Mục tiêu:** Hiểu người dùng và lưu trữ hành vi.
* **Nhiệm vụ:**
  - Code màn hình Onboarding cho User mới: Chọn Thể loại (Genre) và Tâm trạng (Mood).
  - Khởi tạo Database Schemas (`User`, `Interaction`).
  - Bắt sự kiện người dùng: Thời lượng nghe, Nút "Thả tim", Nút "Lưu", Nút "Nghe full".
  - Viết API lưu dữ liệu xuống MongoDB kèm theo Bảng điểm AI (AI Scoring).

## Phase 3: Thuật toán Gợi ý & Tối ưu Trải nghiệm (Recommendation & UX)
* **Mục tiêu:** Cá nhân hóa trải nghiệm nghe nhạc.
* **Nhiệm vụ:**
  - Viết logic lọc nhạc theo Buổi trong ngày (Sáng, Trưa, Tối) dựa trên giờ hệ thống.
  - Viết logic lọc nhạc theo "Tâm trạng" (do User chủ động chọn).
  - Xử lý Deep Link: Chuyển hướng người dùng sang App Spotify/Web khi bấm "Nghe full bài".
  - Tích hợp Media Session API để phát nhạc trong nền.
# Kiến trúc Hệ thống (Clean Architecture trong Next.js)

Dự án sử dụng mô hình Next.js App Router, chia tách rõ ràng các lớp (Layers) để dễ quản lý.

## 1. Presentation Layer (Tầng Giao diện - Frontend)
* **Vị trí:** Thư mục `app/`, `components/`
* **Nhiệm vụ:** Hiển thị UI, bắt sự kiện người dùng. Chỉ chứa logic liên quan đến view.
* **Công nghệ:** React Server Components (Mặc định) và Client Components (`"use client"` cho Audio Player, Swipe UI).
* **State Management:** Sử dụng Zustand hoặc React Context để quản lý trạng thái bài hát đang phát toàn cục (Global State).

## 2. Application & Domain Layer (Tầng Xử lý Logic - Backend)
* **Vị trí:** Thư mục `app/api/`, `services/`, `utils/`
* **Nhiệm vụ:** Chứa các Route Handlers xử lý request từ Client, gọi sang các dịch vụ bên ngoài (Spotify API), và tính toán logic thuật toán (AI Scoring).
* **Quy tắc:** Controller (Route) nhận data -> Gọi Service (Logic) -> Trả về Response. Không viết logic phức tạp trực tiếp trong Route.

## 3. Infrastructure & Data Layer (Tầng Hạ tầng & Dữ liệu)
* **Vị trí:** Thư mục `lib/`, `models/`
* **Nhiệm vụ:** Giao tiếp với CSDL.
* **Công nghệ:** MongoDB và Mongoose (Object Data Modeling).
* **Quy tắc:** Chỉ tầng này mới được phép query trực tiếp vào Database.
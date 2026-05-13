# 🌿🐝 Plant & Bee Management System

Hệ thống quản lý cây trồng, phấn hoa, đàn ong và phân tích dữ liệu phục vụ nghiên cứu thực vật học.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 + TypeScript + TailwindCSS |
| Backend | NestJS + Prisma ORM |
| Database | MySQL 8 |
| Auth | JWT + RBAC |
| AI | Google Gemini API (Vision + Text) |
| Storage | Cloudinary |
| Map | Leaflet + OpenStreetMap |
| Deploy | Docker + docker-compose |

---

## 🚀 Cách chạy nhanh (Docker)

### 1. Clone và cấu hình env

```bash
git clone <repo_url>
cd plant-bee-management

# Sao chép và điền API keys
cp .env.example .env
# Điền: CLOUDINARY_*, GEMINI_API_KEY vào file .env
```

### 2. Chạy bằng Docker Compose

```bash
docker-compose up -d --build
```

### 3. Khởi tạo database

```bash
# Chạy migration tạo bảng
docker exec -it plant_bee_backend npx prisma migrate dev --name init

# Seed dữ liệu mẫu
docker exec -it plant_bee_backend npx ts-node prisma/seed.ts
```

### 4. Truy cập

- **Frontend:** http://localhost:3000
- **API Swagger:** http://localhost:3001/api/docs
- **MySQL:** localhost:3306 (root/rootpassword)

---

## 🔧 Cách chạy thủ công (Development)

### Prerequisites
- Node.js >= 20
- MySQL 8 đang chạy
- npm hoặc yarn

### Backend Setup

```bash
cd backend
npm install

# Cấu hình database
cp .env.example .env
# Điền DATABASE_URL và các API keys

# Chạy migration
npx prisma migrate dev --name init
npx prisma generate

# Seed dữ liệu mẫu
npx ts-node prisma/seed.ts

# Chạy backend
npm run start:dev
# → http://localhost:3001/api
```

### Frontend Setup

```bash
cd frontend
npm install

# Cấu hình API URL
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Chạy frontend
npm run dev
# → http://localhost:3000
```

---

## 👥 Tài khoản mẫu

| Email | Password | Role |
|---|---|---|
| admin@plantbee.com | password123 | ADMIN |
| researcher@plantbee.com | password123 | RESEARCHER |
| farmer@plantbee.com | password123 | FARMER |

---

## 📡 API Endpoints chính

```
POST   /api/auth/register        # Đăng ký
POST   /api/auth/login           # Đăng nhập
GET    /api/auth/profile         # Profile hiện tại

GET    /api/plants               # Danh sách cây (search, filter, page)
POST   /api/plants               # Tạo cây mới
GET    /api/plants/:id           # Chi tiết cây
PATCH  /api/plants/:id           # Cập nhật cây
DELETE /api/plants/:id           # Xóa cây (ADMIN)
POST   /api/plants/:id/upload-image   # Upload ảnh Cloudinary

GET    /api/pollens              # Danh sách phấn hoa
POST   /api/pollens/:id/analyze-image # AI phân tích ảnh

GET    /api/bee-colonies         # Danh sách đàn ong
GET    /api/bee-colonies/map-data    # GPS data cho Leaflet

GET    /api/dashboard/stats      # Thống kê dashboard

POST   /api/ai/analyze-pdf       # AI phân tích PDF

GET    /api/questions            # Câu hỏi Q&A
POST   /api/questions            # Đăng câu hỏi
POST   /api/questions/:id/answers    # Trả lời câu hỏi
```

---

## 🏗️ Cấu trúc thư mục

```
plant-bee-management/
├── backend/
│   ├── src/
│   │   ├── auth/           # JWT Authentication
│   │   ├── plants/         # CRUD cây trồng
│   │   ├── pollens/        # CRUD phấn hoa + AI Vision
│   │   ├── bee-colonies/   # Đàn ong + GPS
│   │   ├── collections/    # Thu hoạch phấn hoa
│   │   ├── dashboard/      # Thống kê
│   │   ├── ai/             # Gemini + Cloudinary services
│   │   ├── questions/      # Q&A system
│   │   ├── common/         # Guards, Decorators, Filters
│   │   └── prisma/         # Database service
│   └── prisma/
│       ├── schema.prisma   # Database schema
│       └── seed.ts         # Dữ liệu mẫu
├── frontend/
│   └── src/
│       ├── app/            # Next.js App Router pages
│       ├── components/     # Reusable UI components
│       ├── hooks/          # React Query hooks
│       ├── lib/            # Axios, Zustand store
│       └── types/          # TypeScript interfaces
└── docker-compose.yml
```

---

## 🔑 Cần cấu hình API keys

1. **Cloudinary** (upload ảnh): https://cloudinary.com → Free plan 25GB
2. **Google Gemini** (AI): https://aistudio.google.com/apikey → Free quota rất cao

---

## 📝 Notes cho sinh viên

- **Guards**: `JwtAuthGuard` + `RolesGuard` áp dụng global trong `app.module.ts`
- **Public routes**: Dùng decorator `@Public()` để bypass JWT
- **Response format**: Tất cả responses đều wrap trong `{ success, data, message }` nhờ `TransformInterceptor`
- **Error handling**: `AllExceptionsFilter` catch mọi lỗi và format về JSON đồng nhất
- **React Query**: Cache data 30s, auto-refetch khi invalidate

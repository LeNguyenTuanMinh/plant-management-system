# Plant & Bee Management System Architecture 🌿🐝

## 1. Kiến trúc Hệ thống (Architecture Overview)
Hệ thống được thiết kế theo chuẩn Clean Architecture với việc tách biệt rõ ràng các tầng:

- **Frontend (Next.js App Router):** Chịu trách nhiệm hiển thị UI/UX, tương tác người dùng, gọi API thông qua Axios và quản lý state với React Query. Các component UI được xây dựng linh hoạt, tái sử dụng (Atomic Design).
- **Backend (NestJS):** Xử lý business logic, xác thực, phân quyền, giao tiếp với database và các service bên thứ ba. Sử dụng Controllers cho routing, Services cho business logic, và Repositories (Prisma) cho Data Access.
- **Database (MySQL):** RDBMS lưu trữ toàn bộ dữ liệu có cấu trúc.
- **AI Service Layer:** Tích hợp Google Gemini API để phân tích hình ảnh (Gemini Vision) và trích xuất dữ liệu từ PDF.
- **Storage (Cloudinary):** Quản lý lưu trữ hình ảnh và PDF (upload, tối ưu hóa).

## 2. Cấu trúc thư mục (Folder Structure)

```text
plant-bee-management/
├── backend/                  # NestJS
│   ├── src/
│   │   ├── auth/             # JWT, Login, Register
│   │   ├── users/            # Quản lý người dùng, Role
│   │   ├── plants/           # CRUD Cây trồng
│   │   ├── pollens/          # Quản lý phấn hoa
│   │   ├── bee-colonies/     # Quản lý đàn ong (GPS map)
│   │   ├── collections/      # Theo dõi thu hoạch
│   │   ├── dashboard/        # API thống kê cho biểu đồ
│   │   ├── ai/               # Gemini Service (Vision & Text)
│   │   ├── questions/        # Q&A System
│   │   ├── common/           # Guards, Interceptors, Filters, Decorators
│   │   ├── prisma/           # Prisma Client Service
│   │   ├── app.module.ts     # Main module
│   │   └── main.ts           # Entry point, Swagger config
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/                 # NextJS App Router
│   ├── src/
│   │   ├── app/              # Routing chính
│   │   │   ├── (auth)/       # /login, /register
│   │   │   ├── dashboard/    # Analytics chart
│   │   │   ├── plants/       # Danh sách cây, thêm mới
│   │   │   ├── pollens/      # Danh sách phấn hoa
│   │   │   ├── bees/         # Bản đồ Leaflet vị trí đàn ong
│   │   │   ├── questions/    # Q&A diễn đàn
│   │   │   ├── layout.tsx    # Root layout (Sidebar, Header)
│   │   │   └── page.tsx      # Landing page
│   │   ├── components/       # Reusable components
│   │   │   ├── ui/           # Button, Input, Modal, Table
│   │   │   ├── map/          # Leaflet map component
│   │   │   └── charts/       # Chart.js component
│   │   ├── lib/              # Axios instance, utils, configs
│   │   ├── hooks/            # Custom hooks (React Query useQuery/useMutation)
│   │   ├── types/            # TypeScript interfaces/types
│   │   └── store/            # State management (Zustand/Context)
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.ts    # Tailwind config, glassmorphism utilities
│   └── tsconfig.json
└── docker-compose.yml        # Orchestration
```

## 3. Thiết kế Database (Prisma Schema)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  RESEARCHER
  BEEKEEPER
  FARMER
  STUDENT
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  fullName  String
  role      Role     @default(FARMER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  questions Question[]
  answers   Answer[]
}

model Plant {
  id             Int      @id @default(autoincrement())
  commonName     String
  scientificName String
  family         String
  genus          String
  season         String?
  region         String?
  description    String?  @db.Text
  imageUrl       String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  pollens Pollen[]
}

model Pollen {
  id               Int      @id @default(autoincrement())
  plantId          Int
  plant            Plant    @relation(fields: [plantId], references: [id])
  morphology       String?  @db.Text
  size             String?
  color            String?
  microscopeImgUrl String?
  aiAnalysisResult String?  @db.Text
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  collections PollenCollection[]
}

model BeeColony {
  id           Int      @id @default(autoincrement())
  colonyCode   String   @unique
  latitude     Float
  longitude    Float
  healthStatus String   // EXCELLENT, GOOD, POOR
  beeSpecies   String
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  collections PollenCollection[]
}

model PollenCollection {
  id            Int       @id @default(autoincrement())
  beeColonyId   Int
  beeColony     BeeColony @relation(fields: [beeColonyId], references: [id])
  pollenId      Int
  pollen        Pollen    @relation(fields: [pollenId], references: [id])
  yieldGrams    Float
  collectedDate DateTime
  notes         String?   @db.Text
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Question {
  id        Int      @id @default(autoincrement())
  userId    Int
  user      User     @relation(fields: [userId], references: [id])
  title     String
  content   String   @db.Text
  imageUrl  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  answers Answer[]
}

model Answer {
  id         Int      @id @default(autoincrement())
  questionId Int
  question   Question @relation(fields: [questionId], references: [id])
  userId     Int
  user       User     @relation(fields: [userId], references: [id])
  content    String   @db.Text
  isAccepted Boolean  @default(false)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
}

model PdfImport {
  id             Int      @id @default(autoincrement())
  fileName       String
  fileUrl        String
  extractedText  String   @db.LongText
  aiAnalysisData Json?
  createdAt      DateTime @default(now())
}
```

## 4. API Routes & Authentication Flow

**Authentication Flow:**
1. Client gửi `email` và `password` đến `POST /auth/login`.
2. NestJS AuthModule kiểm tra mật khẩu (Bcrypt).
3. Nếu hợp lệ, JWT Service tạo Access Token (chứa `userId` & `role`).
4. Client nhận Token, lưu vào HTTP-only Cookie hoặc LocalStorage.
5. Client request kèm header `Authorization: Bearer <token>`.
6. NestJS JwtAuthGuard kiểm tra token hợp lệ và RolesGuard kiểm tra quyền.

**API Routes chính:**
- `POST /auth/login`, `POST /auth/register`
- `GET /plants`, `POST /plants` (Guards: ADMIN, RESEARCHER)
- `POST /plants/upload-image` (Cloudinary integration)
- `GET /pollens`, `POST /pollens`
- `POST /pollens/analyze-image` (Gemini Vision)
- `GET /bee-colonies` (Trả về data có lat, long cho Leaflet map)
- `GET /dashboard/stats` (Tổng quan dữ liệu)
- `POST /ai/pdf-analyze` (Gửi file PDF cho Gemini API xử lý)

## 5. Sample Code

### 5.1. Authentication (Backend - Login)
```typescript
// auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwtService: JwtService) {}

  async login(email: string, pass: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, role: user.role };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: { id: user.id, email: user.email, role: user.role, name: user.fullName }
    };
  }
}
```

### 5.2. CRUD Plants (Backend Controller)
```typescript
// plants.controller.ts
import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { PlantsService } from './plants.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('plants')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PlantsController {
  constructor(private readonly plantsService: PlantsService) {}

  @Get()
  findAll() {
    return this.plantsService.findAll();
  }

  @Post()
  @Roles(Role.ADMIN, Role.RESEARCHER)
  create(@Body() createPlantDto: any) {
    return this.plantsService.create(createPlantDto);
  }
}
```

### 5.3. Image Upload (Cloudinary Service)
```typescript
// cloudinary.service.ts
import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CloudinaryService {
  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: 'plant-bee' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        }
      ).end(file.buffer);
    });
  }
}
```

### 5.4. Gemini AI Integration (Service)
```typescript
// ai.service.ts
import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiService {
  private genAI: GoogleGenerativeAI;

  constructor(private configService: ConfigService) {
    this.genAI = new GoogleGenerativeAI(this.configService.get('GEMINI_API_KEY'));
  }

  async analyzePdfContent(text: string) {
    const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Phân tích đoạn văn bản nghiên cứu thực vật học sau và trích xuất dưới dạng JSON: { "plants": ["tên cây"], "pollenCharacteristics": "đặc điểm" }. Văn bản: ${text}`;
    
    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text());
  }

  async analyzePollenImage(base64Image: string, mimeType: string) {
    const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
    const prompt = "Phân tích hình ảnh kính hiển vi của phấn hoa này và mô tả hình thái học.";
    
    const imageParts = [{
      inlineData: {
        data: base64Image,
        mimeType
      }
    }];

    const result = await model.generateContent([prompt, ...imageParts]);
    return result.response.text();
  }
}
```

### 5.5 Frontend React Query (Lấy danh sách cây)
```tsx
// frontend/src/hooks/usePlants.ts
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/lib/axios';

export const usePlants = () => {
  return useQuery({
    queryKey: ['plants'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/plants');
      return data;
    }
  });
};

// frontend/src/app/plants/page.tsx
'use client';
import { usePlants } from '@/hooks/usePlants';

export default function PlantsPage() {
  const { data: plants, isLoading } = usePlants();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
      {plants?.map(plant => (
        <div key={plant.id} className="bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-lg border border-gray-100">
          <img src={plant.imageUrl} alt={plant.commonName} className="w-full h-48 object-cover rounded-lg" />
          <h2 className="text-xl font-bold mt-4 text-green-800">{plant.commonName}</h2>
          <p className="text-sm text-gray-500 italic">{plant.scientificName}</p>
        </div>
      ))}
    </div>
  );
}
```

## 6. Docker Setup

**docker-compose.yml**
```yaml
version: '3.8'

services:
  db:
    image: mysql:8.0
    container_name: plant_bee_mysql
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: plant_bee_db
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - plant_bee_network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: plant_bee_backend
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=mysql://root:rootpassword@db:3306/plant_bee_db
      - JWT_SECRET=supersecret
      - GEMINI_API_KEY=your_key_here
    depends_on:
      - db
    networks:
      - plant_bee_network
    command: npm run start:dev

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: plant_bee_frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:3001
    depends_on:
      - backend
    networks:
      - plant_bee_network

networks:
  plant_bee_network:
    driver: bridge

volumes:
  mysql_data:
```

## 7. Hướng dẫn chạy project (How to run)

1. **Clone repository và di chuyển vào thư mục:**
   ```bash
   git clone <repo_url>
   cd plant-bee-management
   ```

2. **Cấu hình biến môi trường (Environment Variables):**
   - Copy file `.env.example` thành `.env` trong cả 2 thư mục `frontend` và `backend`.
   - Điền đầy đủ thông tin: `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_*`, `GEMINI_API_KEY`.

3. **Khởi chạy bằng Docker Compose:**
   ```bash
   docker-compose up -d --build
   ```

4. **Khởi tạo Database (Prisma Migration):**
   ```bash
   docker exec -it plant_bee_backend npx prisma migrate dev --name init
   docker exec -it plant_bee_backend npx prisma db seed # (Nếu có script seed dữ liệu mẫu)
   ```

5. **Truy cập:**
   - Frontend: `http://localhost:3000`
   - Backend API / Swagger: `http://localhost:3001/api`

# Project Structure

This document explains the organization of the Latest News Detection project.

## 📁 Folder Organization

### **Frontend (UI & Pages)**
Located in: `src/app/` and `src/components/`

- **`src/app/`** - Next.js App Router pages
  - `page.tsx` - Home page (shows login/register for unauthenticated users)
  - `layout.tsx` - Root layout with conditional header/footer
  - `auth/` - Authentication pages
    - `login/` - Login page and form
    - `register/` - Registration page and form
  - `detections/` - Detection pages (protected, requires authentication)
    - `page.tsx` - List all detections
    - `new/` - Create new detection
    - `[detectionId]/` - View detection details

- **`src/components/`** - Reusable React components
  - `layout/` - Layout components (header, footer)
  - `auth/` - Authentication-related components
  - `detections/` - Detection-related components

### **Backend (API Routes)**
Located in: `src/app/api/`

- **`src/app/api/auth/`** - Authentication endpoints
  - `login/route.ts` - Login API
  - `register/route.ts` - Registration API
  - `logout/route.ts` - Logout API
  - `me/route.ts` - Get current user
  - `my-detections/route.ts` - Get user's detections

- **`src/app/api/detections/`** - Detection endpoints
  - `route.ts` - List/create detections
  - `[detectionId]/route.ts` - Get/update/delete specific detection

### **Database & Schema**
Located in: `prisma/`

- **`prisma/schema.prisma`** - Database schema definition
  - User model
  - Detection model
  - Session model
  - Enums (UserRole, DetectionCondition, GenderType)

### **Utilities & Libraries**
Located in: `src/lib/`

- **`src/lib/`** - Shared utilities
  - `auth.ts` - Authentication helpers
  - `session.ts` - Session management
  - `prisma.ts` - Prisma client instance
  - `config.ts` - Configuration
  - `http.ts` - HTTP response helpers
  - `cors.ts` - CORS configuration

### **Types**
Located in: `src/types/`

- **`src/types/`** - TypeScript type definitions
  - `detection.ts` - Detection-related types

### **Public Assets**
Located in: `public/`

- **`public/`** - Static files
  - `uploads/` - User-uploaded images

## 🔐 Authentication Flow

1. **Unauthenticated users** see login/register page on home (`/`)
2. **After login/register**, users are redirected to `/detections`
3. **All detection pages** require authentication (redirect to `/` if not logged in)
4. **Header/Footer** only show when user is authenticated

## 🚀 Getting Started

1. Install dependencies: `npm install`
2. Set up database: Configure `DATABASE_URL` in `.env`
3. Generate Prisma client: `npm run db:generate`
4. Run migrations: `npx prisma migrate dev`
5. Start dev server: `npm run dev`

## 📝 Notes

- The project uses Next.js 16 with App Router
- Authentication is session-based using Prisma sessions
- All API routes are in `src/app/api/`
- All pages are in `src/app/` following Next.js conventions


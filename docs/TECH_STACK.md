# 예산 통합 관리 시스템 - 기술 스택 문서

> 작성일: 2026-02-06 | 버전: 1.0

---

## 목차

1. [기술 스택 개요](#1-기술-스택-개요)
2. [프론트엔드](#2-프론트엔드)
3. [백엔드 및 데이터베이스](#3-백엔드-및-데이터베이스)
4. [인증 시스템](#4-인증-시스템)
5. [파일 저장소](#5-파일-저장소)
6. [차트 및 시각화](#6-차트-및-시각화)
7. [문서 내보내기](#7-문서-내보내기)
8. [개발 환경 설정](#8-개발-환경-설정)

---

## 1. 기술 스택 개요

| 구분 | 기술 | 버전 | 용도 |
|------|------|------|------|
| 프레임워크 | Next.js | 15.x | 풀스택 React 프레임워크 |
| 언어 | TypeScript | 5.x | 타입 안정성 |
| UI 라이브러리 | shadcn/ui | Latest | 컴포넌트 시스템 |
| 스타일링 | Tailwind CSS | 4.x | 유틸리티 CSS |
| ORM | Prisma | 7.x | 데이터베이스 ORM |
| 데이터베이스 | PostgreSQL | 16.x | 관계형 데이터베이스 |
| 인증 | Auth.js (NextAuth v5) | 5.x | OAuth/인증 |
| 파일 저장 | AWS S3 | - | 영수증 이미지 |
| 차트 | Recharts | 2.x | 데이터 시각화 |
| Excel | SheetJS (xlsx) | Latest | Excel 내보내기 |
| PDF | @react-pdf/renderer | Latest | PDF 생성 |

---

## 2. 프론트엔드

### 2.1 Next.js 15 App Router

Next.js 15는 React 19를 기반으로 하며, App Router를 통해 최신 React 기능을 지원합니다.

#### 핵심 특징

| 기능 | 설명 |
|------|------|
| **Server Components** | 기본값, 서버에서 렌더링, DB 직접 접근 가능 |
| **Client Components** | `"use client"` 선언 필요, useState/useEffect 사용 |
| **Server Actions** | 폼 제출 및 데이터 변경을 서버에서 처리 |
| **React Compiler** | 자동 최적화로 useMemo/useCallback 감소 |

#### 프로젝트 구조

```
budget-manager/
├── app/                    # App Router 라우트
│   ├── (auth)/            # 인증 관련 그룹
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/       # 대시보드 그룹
│   │   ├── budget/        # 예산 관리
│   │   ├── expense/       # 지출 관리
│   │   ├── transaction/   # 출납 관리
│   │   └── report/        # 보고서
│   ├── api/               # API Routes
│   └── layout.tsx         # 루트 레이아웃
├── components/            # 재사용 컴포넌트
│   ├── ui/               # shadcn/ui 컴포넌트
│   └── shared/           # 공통 컴포넌트
├── lib/                   # 유틸리티 함수
├── prisma/               # Prisma 스키마
└── types/                # TypeScript 타입
```

#### 라우팅 설정

```typescript
// app/budget/[id]/page.tsx - 동적 라우트
export default async function BudgetPage({
  params
}: {
  params: { id: string }
}) {
  const budget = await getBudget(params.id);
  return <BudgetDetail budget={budget} />;
}

// 캐싱 전략
export const dynamic = 'force-dynamic'; // SSR 강제
export const revalidate = 60; // ISR 60초
```

#### 참고 문서
- [Next.js 공식 문서](https://nextjs.org/docs)
- [App Router 가이드](https://nextjs.org/docs/app)
- [Next.js 15 블로그](https://nextjs.org/blog/next-15)

---

### 2.2 shadcn/ui

shadcn/ui는 복사-붙여넣기 방식의 컴포넌트 라이브러리로, Radix Primitives와 Tailwind CSS 기반입니다.

#### 설치 방법

```bash
# Next.js 프로젝트 초기화 후
npx shadcn@latest init

# 필요한 컴포넌트 추가
npx shadcn@latest add button
npx shadcn@latest add table
npx shadcn@latest add form
npx shadcn@latest add dialog
npx shadcn@latest add toast
npx shadcn@latest add select
npx shadcn@latest add card
npx shadcn@latest add tabs
```

#### 프로젝트에 필요한 컴포넌트

| 컴포넌트 | 용도 |
|----------|------|
| `Button` | 버튼 액션 |
| `Table` | 예산/지출 목록 |
| `Form` | 입력 폼 |
| `Dialog` | 모달 창 |
| `Toast` | 알림 메시지 |
| `Select` | 드롭다운 선택 |
| `Card` | 대시보드 카드 |
| `Tabs` | 탭 네비게이션 |
| `Progress` | 집행률 표시 |
| `Badge` | 상태 배지 |
| `Calendar` | 날짜 선택 |
| `Popover` | 팝오버 메뉴 |

#### 사용 예시

```tsx
// components/budget/BudgetCard.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function BudgetCard({ budget }: { budget: Budget }) {
  const executionRate = (budget.spent / budget.amount) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{budget.category}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>예산: {budget.amount.toLocaleString()}원</span>
            <span>집행: {budget.spent.toLocaleString()}원</span>
          </div>
          <Progress value={executionRate} />
          <p className="text-xs text-muted-foreground">
            집행률: {executionRate.toFixed(1)}%
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### 참고 문서
- [shadcn/ui 공식 문서](https://ui.shadcn.com/docs)
- [Next.js 설치 가이드](https://ui.shadcn.com/docs/installation/next)

---

### 2.3 Tailwind CSS

#### 설정 파일

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // 예산 상태 색상
        budget: {
          safe: '#22c55e',      // 50% 미만
          warning: '#eab308',   // 50-80%
          danger: '#ef4444',    // 80% 이상
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

---

## 3. 백엔드 및 데이터베이스

### 3.1 Prisma ORM 7.x

Prisma 7은 Rust 엔진 없이 순수 TypeScript로 동작하여 더 빠른 시작과 간편한 배포를 제공합니다.

#### 설치 및 초기화

```bash
# Prisma 설치
npm install prisma @prisma/client

# 초기화 (PostgreSQL)
npx prisma init --datasource-provider postgresql
```

#### 스키마 정의

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 사용자
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  password  String?
  role      Role     @default(MEMBER)
  teamId    String?
  team      Team?    @relation(fields: [teamId], references: [id])
  expenses  Expense[]
  approvals Approval[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  ADMIN      // 관리자 (회장, 부회장)
  ACCOUNTANT // 회계 담당자
  LEADER     // 팀장
  MEMBER     // 일반 회원
  VIEWER     // 열람 전용
}

// 팀/부서
model Team {
  id      String @id @default(cuid())
  name    String
  members User[]
}

// 예산 항목 (계층 구조)
model BudgetCategory {
  id        String           @id @default(cuid())
  name      String
  code      String           @unique
  parentId  String?
  parent    BudgetCategory?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children  BudgetCategory[] @relation("CategoryHierarchy")
  budgets   Budget[]
  expenses  Expense[]
}

// 예산
model Budget {
  id          String         @id @default(cuid())
  year        Int
  quarter     Int?           // null이면 연간
  categoryId  String
  category    BudgetCategory @relation(fields: [categoryId], references: [id])
  amount      Decimal        @db.Decimal(15, 2)
  status      BudgetStatus   @default(DRAFT)
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
}

enum BudgetStatus {
  DRAFT      // 작성 중
  PENDING    // 검토 대기
  APPROVED   // 승인됨
  REJECTED   // 반려됨
}

// 지출 요청
model Expense {
  id          String         @id @default(cuid())
  title       String
  description String?
  amount      Decimal        @db.Decimal(15, 2)
  categoryId  String
  category    BudgetCategory @relation(fields: [categoryId], references: [id])
  requesterId String
  requester   User           @relation(fields: [requesterId], references: [id])
  status      ExpenseStatus  @default(PENDING)
  isUrgent    Boolean        @default(false)
  attachments Attachment[]
  approvals   Approval[]
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @updatedAt
}

enum ExpenseStatus {
  PENDING    // 승인 대기
  APPROVED   // 승인됨
  REJECTED   // 반려됨
  PAID       // 지급 완료
}

// 승인 이력
model Approval {
  id        String   @id @default(cuid())
  expenseId String
  expense   Expense  @relation(fields: [expenseId], references: [id])
  approverId String
  approver  User     @relation(fields: [approverId], references: [id])
  status    ApprovalStatus
  comment   String?
  createdAt DateTime @default(now())
}

enum ApprovalStatus {
  APPROVED
  REJECTED
}

// 첨부 파일
model Attachment {
  id        String   @id @default(cuid())
  filename  String
  url       String
  mimeType  String
  size      Int
  expenseId String?
  expense   Expense? @relation(fields: [expenseId], references: [id])
  transactionId String?
  transaction Transaction? @relation(fields: [transactionId], references: [id])
  createdAt DateTime @default(now())
}

// 입출금 거래
model Transaction {
  id          String      @id @default(cuid())
  date        DateTime
  type        TransactionType
  amount      Decimal     @db.Decimal(15, 2)
  description String
  categoryId  String?
  paymentMethod PaymentMethod
  attachments Attachment[]
  balance     Decimal     @db.Decimal(15, 2) // 잔액
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

enum TransactionType {
  INCOME     // 수입
  EXPENSE    // 지출
}

enum PaymentMethod {
  CASH       // 현금
  CARD       // 카드
  TRANSFER   // 계좌이체
}

// 감사 로그
model AuditLog {
  id        String   @id @default(cuid())
  userId    String
  action    String
  tableName String
  recordId  String
  oldData   Json?
  newData   Json?
  createdAt DateTime @default(now())
}
```

#### 마이그레이션 명령어

```bash
# 개발 마이그레이션
npx prisma migrate dev --name init

# 프로덕션 마이그레이션
npx prisma migrate deploy

# Prisma Client 생성
npx prisma generate

# Prisma Studio (GUI)
npx prisma studio
```

#### 사용 예시

```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// 예산 조회 예시
export async function getBudgetWithExpenses(budgetId: string) {
  return prisma.budget.findUnique({
    where: { id: budgetId },
    include: {
      category: true,
      expenses: {
        include: {
          requester: true,
          approvals: true,
        },
      },
    },
  });
}
```

#### 참고 문서
- [Prisma 공식 문서](https://www.prisma.io/docs)
- [PostgreSQL 퀵스타트](https://www.prisma.io/docs/getting-started/prisma-orm/quickstart/postgresql)
- [Prisma 7 릴리즈 노트](https://www.prisma.io/blog/announcing-prisma-orm-7-0-0)

---

### 3.2 PostgreSQL

#### Docker Compose 설정

```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    container_name: budget-db
    environment:
      POSTGRES_USER: budget_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: budget_manager
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U budget_user -d budget_manager"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

#### 환경 변수

```bash
# .env
DATABASE_URL="postgresql://budget_user:password@localhost:5432/budget_manager?schema=public"
```

---

## 4. 인증 시스템

### 4.1 Auth.js v5 (NextAuth)

Auth.js v5는 NextAuth의 다음 버전으로, Next.js 14+ App Router에 최적화되어 있습니다.

#### 설치

```bash
npm install next-auth@beta @auth/prisma-adapter
```

#### 설정 파일

```typescript
// auth.ts (프로젝트 루트)
import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Kakao from "next-auth/providers/kakao";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    // 소셜 로그인
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Kakao({
      clientId: process.env.KAKAO_CLIENT_ID,
      clientSecret: process.env.KAKAO_CLIENT_SECRET,
    }),
    // 이메일/비밀번호 로그인
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
});
```

#### API Route 설정

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/auth";
export const { GET, POST } = handlers;
```

#### 미들웨어 (권한 보호)

```typescript
// middleware.ts
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role;

  // 인증이 필요한 경로
  const protectedPaths = ["/dashboard", "/budget", "/expense", "/transaction"];
  const isProtected = protectedPaths.some(path => pathname.startsWith(path));

  if (isProtected && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // 관리자 전용 경로
  const adminPaths = ["/admin", "/users"];
  const isAdminPath = adminPaths.some(path => pathname.startsWith(path));

  if (isAdminPath && userRole !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

#### 세션 사용 예시

```typescript
// Server Component에서
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return <Dashboard user={session.user} />;
}

// Client Component에서
"use client";
import { useSession } from "next-auth/react";

export function UserProfile() {
  const { data: session, status } = useSession();

  if (status === "loading") return <Skeleton />;
  if (!session) return null;

  return <div>안녕하세요, {session.user.name}님</div>;
}
```

#### 참고 문서
- [Auth.js 마이그레이션 가이드](https://authjs.dev/getting-started/migrating-to-v5)
- [NextAuth.js 공식 문서](https://next-auth.js.org/)

---

## 5. 파일 저장소

### 5.1 AWS S3 Presigned URL

영수증 및 증빙 파일 업로드에 Presigned URL 방식을 사용합니다.

#### 설치

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

#### 환경 변수

```bash
# .env
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=budget-manager-files
```

#### S3 클라이언트 설정

```typescript
// lib/s3.ts
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// 업로드용 Presigned URL 생성
export async function getUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 }); // 1시간
  return url;
}

// 다운로드용 Presigned URL 생성
export async function getDownloadUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: key,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  return url;
}
```

#### API Route

```typescript
// app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUploadUrl } from "@/lib/s3";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { filename, contentType } = await req.json();

  // 고유 키 생성
  const ext = filename.split('.').pop();
  const key = `receipts/${uuidv4()}.${ext}`;

  const uploadUrl = await getUploadUrl(key, contentType);

  return NextResponse.json({
    uploadUrl,
    key,
    fileUrl: `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
  });
}
```

#### 클라이언트 업로드 컴포넌트

```tsx
// components/FileUpload.tsx
"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export function FileUpload({ onUploadComplete }: { onUploadComplete: (url: string) => void }) {
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setIsUploading(true);

    // 1. Presigned URL 요청
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
      }),
    });

    const { uploadUrl, fileUrl } = await res.json();

    // 2. S3에 직접 업로드 (XHR로 진행률 추적)
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setProgress((e.loaded / e.total) * 100);
      }
    };

    xhr.onload = () => {
      setIsUploading(false);
      onUploadComplete(fileUrl);
    };

    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.send(file);
  };

  return (
    <div className="space-y-2">
      <input
        type="file"
        accept="image/*,.pdf"
        onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
        disabled={isUploading}
      />
      {isUploading && <Progress value={progress} />}
    </div>
  );
}
```

#### 참고 문서
- [AWS S3 Presigned URLs 가이드](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html)
- [Next.js S3 업로드 튜토리얼](https://conermurphy.com/blog/presigned-urls-nextjs-s3-upload/)

---

## 6. 차트 및 시각화

### 6.1 Recharts

Recharts는 React와 D3 기반의 선언적 차트 라이브러리입니다.

#### 설치

```bash
npm install recharts
```

#### 대시보드 차트 컴포넌트

```tsx
// components/charts/BudgetChart.tsx
"use client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface BudgetData {
  category: string;
  budget: number;
  spent: number;
}

export function BudgetExecutionChart({ data }: { data: BudgetData[] }) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="category" />
        <YAxis
          tickFormatter={(value) => `${(value / 10000).toFixed(0)}만`}
        />
        <Tooltip
          formatter={(value: number) => `${value.toLocaleString()}원`}
        />
        <Legend />
        <Bar dataKey="budget" name="예산" fill="#8884d8" />
        <Bar dataKey="spent" name="집행" fill="#82ca9d" />
      </BarChart>
    </ResponsiveContainer>
  );
}
```

```tsx
// components/charts/MonthlyTrendChart.tsx
"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

export function MonthlyTrendChart({ data }: { data: MonthlyData[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis tickFormatter={(value) => `${(value / 10000).toFixed(0)}만`} />
        <Tooltip formatter={(value: number) => `${value.toLocaleString()}원`} />
        <Legend />
        <Line
          type="monotone"
          dataKey="income"
          name="수입"
          stroke="#22c55e"
          strokeWidth={2}
        />
        <Line
          type="monotone"
          dataKey="expense"
          name="지출"
          stroke="#ef4444"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

```tsx
// components/charts/ExpenseRatioChart.tsx
"use client";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];

interface CategoryData {
  name: string;
  value: number;
}

export function ExpenseRatioChart({ data }: { data: CategoryData[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          outerRadius={80}
          dataKey="value"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number) => `${value.toLocaleString()}원`} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
```

#### 참고 문서
- [Recharts 공식 문서](https://recharts.org/)
- [Recharts GitHub](https://github.com/recharts/recharts)

---

## 7. 문서 내보내기

### 7.1 Excel 내보내기 (SheetJS)

#### 설치

```bash
npm install xlsx file-saver
npm install -D @types/file-saver
```

#### Excel 유틸리티

```typescript
// lib/excel.ts
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

interface TransactionData {
  date: string;
  description: string;
  income: number;
  expense: number;
  balance: number;
}

export function exportToExcel(
  data: TransactionData[],
  filename: string = "현금출납부"
) {
  // 워크시트 생성
  const worksheet = XLSX.utils.json_to_sheet(data, {
    header: ["date", "description", "income", "expense", "balance"],
  });

  // 헤더 이름 변경
  XLSX.utils.sheet_add_aoa(worksheet, [
    ["날짜", "적요", "수입", "지출", "잔액"]
  ], { origin: "A1" });

  // 열 너비 설정
  worksheet["!cols"] = [
    { wch: 12 },  // 날짜
    { wch: 30 },  // 적요
    { wch: 15 },  // 수입
    { wch: 15 },  // 지출
    { wch: 15 },  // 잔액
  ];

  // 워크북 생성
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "출납부");

  // 파일 저장
  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(blob, `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`);
}
```

#### 사용 예시

```tsx
// components/ExportButton.tsx
"use client";
import { Button } from "@/components/ui/button";
import { exportToExcel } from "@/lib/excel";
import { Download } from "lucide-react";

export function ExportExcelButton({ data }: { data: TransactionData[] }) {
  return (
    <Button
      variant="outline"
      onClick={() => exportToExcel(data)}
    >
      <Download className="mr-2 h-4 w-4" />
      Excel 다운로드
    </Button>
  );
}
```

#### 참고 문서
- [SheetJS 공식 문서](https://docs.sheetjs.com/)
- [React 데모](https://docs.sheetjs.com/docs/demos/frontend/react/)

---

### 7.2 PDF 생성 (@react-pdf/renderer)

#### 설치

```bash
npm install @react-pdf/renderer
```

#### PDF 템플릿

```tsx
// lib/pdf/ReportTemplate.tsx
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";

// 한글 폰트 등록
Font.register({
  family: "NotoSansKR",
  src: "/fonts/NotoSansKR-Regular.ttf",
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "NotoSansKR",
  },
  title: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: "center",
  },
  table: {
    width: "100%",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingVertical: 8,
  },
  tableHeader: {
    backgroundColor: "#f3f4f6",
    fontWeight: "bold",
  },
  tableCell: {
    flex: 1,
    fontSize: 10,
    textAlign: "center",
  },
  summary: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#f9fafb",
  },
});

interface ReportData {
  title: string;
  period: string;
  transactions: Array<{
    date: string;
    description: string;
    income: number;
    expense: number;
    balance: number;
  }>;
  totalIncome: number;
  totalExpense: number;
  finalBalance: number;
}

export function MonthlyReportPDF({ data }: { data: ReportData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>{data.title}</Text>
        <Text style={{ marginBottom: 10, fontSize: 12 }}>
          기간: {data.period}
        </Text>

        {/* 테이블 헤더 */}
        <View style={[styles.tableRow, styles.tableHeader]}>
          <Text style={styles.tableCell}>날짜</Text>
          <Text style={[styles.tableCell, { flex: 2 }]}>적요</Text>
          <Text style={styles.tableCell}>수입</Text>
          <Text style={styles.tableCell}>지출</Text>
          <Text style={styles.tableCell}>잔액</Text>
        </View>

        {/* 테이블 본문 */}
        {data.transactions.map((tx, i) => (
          <View key={i} style={styles.tableRow}>
            <Text style={styles.tableCell}>{tx.date}</Text>
            <Text style={[styles.tableCell, { flex: 2 }]}>{tx.description}</Text>
            <Text style={styles.tableCell}>
              {tx.income > 0 ? tx.income.toLocaleString() : "-"}
            </Text>
            <Text style={styles.tableCell}>
              {tx.expense > 0 ? tx.expense.toLocaleString() : "-"}
            </Text>
            <Text style={styles.tableCell}>{tx.balance.toLocaleString()}</Text>
          </View>
        ))}

        {/* 요약 */}
        <View style={styles.summary}>
          <Text style={{ fontSize: 12, marginBottom: 5 }}>
            총 수입: {data.totalIncome.toLocaleString()}원
          </Text>
          <Text style={{ fontSize: 12, marginBottom: 5 }}>
            총 지출: {data.totalExpense.toLocaleString()}원
          </Text>
          <Text style={{ fontSize: 12, fontWeight: "bold" }}>
            최종 잔액: {data.finalBalance.toLocaleString()}원
          </Text>
        </View>
      </Page>
    </Document>
  );
}
```

#### PDF 다운로드

```tsx
// components/PDFDownloadButton.tsx
"use client";
import { pdf } from "@react-pdf/renderer";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { MonthlyReportPDF } from "@/lib/pdf/ReportTemplate";

export function PDFDownloadButton({ data }: { data: ReportData }) {
  const handleDownload = async () => {
    const blob = await pdf(<MonthlyReportPDF data={data} />).toBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${data.title}_${data.period}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="outline" onClick={handleDownload}>
      <FileText className="mr-2 h-4 w-4" />
      PDF 다운로드
    </Button>
  );
}
```

#### 참고 문서
- [React-PDF 공식 문서](https://react-pdf.org/)
- [GitHub](https://github.com/diegomura/react-pdf)

---

## 8. 개발 환경 설정

### 8.1 패키지 설치 명령어

```bash
# 프로젝트 생성
npx create-next-app@latest budget-manager --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

cd budget-manager

# shadcn/ui 설치
npx shadcn@latest init

# 데이터베이스
npm install prisma @prisma/client
npm install -D prisma

# 인증
npm install next-auth@beta @auth/prisma-adapter bcryptjs
npm install -D @types/bcryptjs

# 파일 업로드
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner uuid
npm install -D @types/uuid

# 차트
npm install recharts

# 문서 내보내기
npm install xlsx file-saver @react-pdf/renderer
npm install -D @types/file-saver

# 유틸리티
npm install date-fns zod react-hook-form @hookform/resolvers
npm install lucide-react

# 개발 도구
npm install -D @types/node
```

### 8.2 환경 변수 템플릿

```bash
# .env.example

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/budget_manager?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# OAuth Providers
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
KAKAO_CLIENT_ID=""
KAKAO_CLIENT_SECRET=""

# AWS S3
AWS_REGION="ap-northeast-2"
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_S3_BUCKET="budget-manager-files"

# Email (Optional)
SMTP_HOST=""
SMTP_PORT=""
SMTP_USER=""
SMTP_PASSWORD=""
```

### 8.3 ESLint 설정

```json
// .eslintrc.json
{
  "extends": [
    "next/core-web-vitals",
    "next/typescript"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "warn",
    "@typescript-eslint/no-explicit-any": "warn"
  }
}
```

---

## 참고 자료 (Sources)

### 프레임워크 & 라이브러리
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Next.js 15 블로그](https://nextjs.org/blog/next-15)
- [shadcn/ui 공식 문서](https://ui.shadcn.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

### 데이터베이스 & ORM
- [Prisma 공식 문서](https://www.prisma.io/docs)
- [Prisma PostgreSQL 퀵스타트](https://www.prisma.io/docs/getting-started/prisma-orm/quickstart/postgresql)
- [Prisma 7 릴리즈](https://www.prisma.io/blog/announcing-prisma-orm-7-0-0)

### 인증
- [Auth.js v5 마이그레이션](https://authjs.dev/getting-started/migrating-to-v5)
- [NextAuth.js](https://next-auth.js.org/)

### 파일 업로드
- [AWS S3 Presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html)
- [Next.js S3 업로드 가이드](https://conermurphy.com/blog/presigned-urls-nextjs-s3-upload/)

### 차트 & 문서
- [Recharts 공식 문서](https://recharts.org/)
- [SheetJS 문서](https://docs.sheetjs.com/)
- [React-PDF](https://react-pdf.org/)

---

*— 문서 끝 —*

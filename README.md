# 예산 통합 관리 시스템

> 예산 편성, 지출 관리, 출납 기록을 통합 관리하는 웹 애플리케이션

단체 및 동아리의 재정을 효율적으로 관리할 수 있는 현대적인 예산 관리 시스템입니다. 예산 작성부터 집행, 출납까지 전 과정을 온라인에서 체계적으로 관리하고, 투명한 재정 현황을 공개할 수 있습니다.

## 주요 기능

### 예산 관리
- **예산 편성**: 연간/분기별 예산을 항목별로 계획하고 관리
- **계층 구조**: 대분류 → 중분류 → 소분류 계층적 예산 항목 지원
- **승인 워크플로우**: 예산안 작성 → 검토 → 최종 승인
- **예산 집행률**: 실시간 예산 대비 지출 현황 모니터링

### 지출 관리
- **지출 요청**: 영수증 첨부와 함께 지출 요청 작성
- **다단계 승인**: 요청자 → 팀장 → 회계 담당자 순서로 단계별 승인
- **상태 추적**: 대기, 승인, 반려, 지급 상태 관리
- **긴급 표시**: 긴급 지출 요청 우선 처리

### 출납 관리
- **수입/지출 기록**: 현금, 카드, 계좌이체 등 다양한 결제 수단 지원
- **자동 잔액 계산**: 거래 기록 입력 시 잔액 자동 계산
- **장부 관리**: 현금출납부 형식의 거래 내역 조회

### 보고서 및 분석
- **예산 실행률 분석**: 항목별 편성 대비 집행 현황
- **월별 추이 분석**: 시간 경과에 따른 수입/지출 변화 추적
- **카테고리별 분석**: 항목별 지출 비율 및 추이
- **내보내기**: CSV/Excel 형식으로 데이터 다운로드

### 사용자 권한 관리
- **관리자**: 모든 기능 접근, 사용자 관리, 최종 승인
- **회계**: 입출금 기록, 지출 승인, 보고서 생성
- **팀장**: 소속 팀 지출 요청 승인, 팀 예산 조회
- **일반 회원**: 지출 요청, 본인 요청 내역 조회, 대시보드 열람
- **열람자**: 대시보드 및 보고서 읽기 전용

## 기술 스택

### 프론트엔드
- **React 19** - 최신 UI 라이브러리
- **Next.js 16** - 풀스택 프레임워크
- **TypeScript** - 타입 안정성
- **Tailwind CSS 4** - 유틸리티 기반 스타일링
- **shadcn/ui** - 고품질 UI 컴포넌트 라이브러리

### 백엔드
- **Next.js API Routes** - RESTful API 서버
- **NextAuth.js v5** - 사용자 인증 및 세션 관리
- **Prisma ORM** - 데이터베이스 접근 계층

### 데이터베이스
- **PostgreSQL 16** - 관계형 데이터베이스
- **Prisma** - ORM 및 마이그레이션 관리

### 라이브러리
- **Recharts** - 차트 및 그래프 시각화
- **React Hook Form** - 폼 상태 관리
- **Zod** - 스키마 검증
- **date-fns** - 날짜 조작 및 포맷팅
- **Sonner** - 토스트 알림

## 시작하기

### 필수 조건
- Node.js 20.0 이상
- npm 또는 yarn
- PostgreSQL 16 이상 (로컬 또는 Docker)

### 설치

#### 1. 저장소 클론
```bash
git clone <repository-url>
cd budget-manager
```

#### 2. 의존성 설치
```bash
npm install
```

#### 3. 환경 변수 설정
```bash
cp .env.example .env
```

`.env` 파일 수정:
```env
# 데이터베이스
DATABASE_URL="postgresql://budget_user:budget_password@localhost:5432/budget_manager?schema=public"

# NextAuth 설정
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
```

NEXTAUTH_SECRET 생성:
```bash
openssl rand -base64 32
```

#### 4. 데이터베이스 설정

**Option A: Docker Compose 사용 (권장)**
```bash
docker-compose up -d
```

**Option B: 로컬 PostgreSQL 사용**
```bash
# PostgreSQL이 이미 설치되어 있다고 가정
createdb budget_manager
createuser budget_user -P  # 비밀번호: budget_password
```

#### 5. 데이터베이스 마이그레이션
```bash
npx prisma migrate dev
```

초기 마이그레이션 이름 입력 시 기본값 사용하면 됩니다.

#### 6. Seed 데이터 로드 (선택사항)
```bash
npx prisma db seed
```

#### 7. 개발 서버 시작
```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 테스트 계정

기본 Seed 데이터가 로드되면 다음 계정으로 로그인 가능:

| 계정 | 이메일 | 비밀번호 | 권한 |
|------|--------|----------|------|
| 관리자 | `admin@example.com` | `admin123` | ADMIN |
| 회계 | `accountant@example.com` | `test123` | ACCOUNTANT |
| 팀장 | `leader@example.com` | `test123` | LEADER |
| 일반 회원 | `member@example.com` | `test123` | MEMBER |

## 프로젝트 구조

```
budget-manager/
├── src/
│   ├── app/
│   │   ├── (dashboard)/          # 인증된 사용자 라우트
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx           # 메인 대시보드
│   │   │   ├── budgets/           # 예산 관리 페이지
│   │   │   ├── expenses/          # 지출 관리 페이지
│   │   │   ├── transactions/      # 출납 관리 페이지
│   │   │   └── reports/           # 보고서 페이지
│   │   ├── api/                   # REST API 엔드포인트
│   │   │   ├── budgets/           # 예산 API
│   │   │   ├── expenses/          # 지출 API
│   │   │   ├── transactions/      # 거래 API
│   │   │   ├── reports/           # 보고서 API
│   │   │   ├── users/             # 사용자 API
│   │   │   └── auth/              # 인증 API
│   │   └── auth/                  # NextAuth 설정
│   ├── components/
│   │   ├── ui/                    # shadcn UI 컴포넌트
│   │   ├── dashboard/             # 대시보드 컴포넌트
│   │   ├── budgets/               # 예산 관련 컴포넌트
│   │   ├── expenses/              # 지출 관련 컴포넌트
│   │   └── ...
│   └── lib/                       # 유틸리티 함수
│       ├── auth.ts                # 인증 관련 함수
│       ├── api.ts                 # API 호출 함수
│       └── utils.ts               # 공통 유틸리티
├── prisma/
│   ├── schema.prisma              # 데이터베이스 스키마
│   └── migrations/                # 마이그레이션 파일
├── docs/                          # 문서
│   ├── ARCHITECTURE.md            # 아키텍처 설명
│   ├── API.md                     # API 문서
│   └── DEPLOYMENT.md              # 배포 가이드
├── docker-compose.yml             # Docker 설정
├── package.json
├── tsconfig.json
└── .env.example                   # 환경 변수 템플릿
```

## 주요 페이지

### 대시보드
- 현재 잔액 및 월별 수입/지출 요약
- 예산 대비 집행률 차트
- 최근 거래 내역
- 미승인 지출 요청 알림

### 예산 관리
- 예산 항목 계층 구조 열람
- 연간/분기별 예산 편성 및 수정
- 예산 집행률 모니터링
- 예산 승인 워크플로우

### 지출 관리
- 지출 요청 작성 및 영수증 첨부
- 승인 대기 중인 지출 요청 목록
- 지출 승인/반려 처리
- 지출 내역 검색 및 필터링

### 출납 관리
- 입출금 거래 기록
- 현금출납부 조회
- 거래 내역 필터링 및 검색
- 잔액 현황 확인

### 보고서
- 예산 실행률 분석
- 수입/지출 추이 분석
- 카테고리별 지출 분석
- 결제 수단별 분석
- CSV/Excel 형식 내보내기

## 개발

### 개발 서버 실행
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
npm start
```

### 린트 및 포맷팅
```bash
npm run lint
```

### 데이터베이스

#### Prisma Studio 열기 (GUI 데이터 탐색)
```bash
npx prisma studio
```

#### 마이그레이션 생성
```bash
npx prisma migrate dev --name <마이그레이션_이름>
```

#### 마이그레이션 적용
```bash
npx prisma migrate deploy
```

#### 데이터베이스 리셋 (개발 환경만)
```bash
npx prisma migrate reset
```

## API 문서

자세한 API 문서는 [docs/API.md](docs/API.md)를 참고하세요.

### 주요 엔드포인트

| 엔드포인트 | 메서드 | 설명 |
|----------|--------|------|
| `/api/budgets` | GET | 예산 목록 조회 |
| `/api/budgets` | POST | 예산 생성 |
| `/api/budgets/:id` | GET | 예산 상세 조회 |
| `/api/expenses` | GET | 지출 목록 조회 |
| `/api/expenses` | POST | 지출 요청 생성 |
| `/api/expenses/:id/approve` | POST | 지출 승인 |
| `/api/expenses/:id/reject` | POST | 지출 반려 |
| `/api/transactions` | GET | 거래 목록 조회 |
| `/api/transactions` | POST | 거래 기록 생성 |
| `/api/reports/*` | GET | 보고서 데이터 조회 |

전체 API 문서는 [docs/API.md](docs/API.md) 참고

## 배포

### Vercel 배포 (권장)
```bash
npm install -g vercel
vercel
```

자세한 배포 가이드는 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)를 참고하세요.

### 자체 서버 배포
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)의 "Docker 배포" 섹션 참고

## 문서

- [ARCHITECTURE.md](docs/ARCHITECTURE.md) - 시스템 아키텍처 및 설계
- [API.md](docs/API.md) - 전체 API 레퍼런스
- [DEPLOYMENT.md](docs/DEPLOYMENT.md) - 배포 가이드
- [CONTRIBUTING.md](CONTRIBUTING.md) - 기여 가이드
- [CHANGELOG.md](CHANGELOG.md) - 변경 이력

## 문제 해결

### 데이터베이스 연결 오류
```
error: password authentication failed for user "budget_user"
```
- `.env`의 `DATABASE_URL` 확인
- PostgreSQL이 실행 중인지 확인
- 사용자명 및 비밀번호 재확인

### 마이그레이션 실패
```bash
# 데이터베이스 상태 확인
npx prisma migrate status

# 마이그레이션 일관성 복구
npx prisma migrate resolve --rolled-back "<migration_name>"
```

### 포트 이미 사용 중
```bash
# 다른 포트에서 실행
npm run dev -- -p 3001
```

## 라이선스

MIT License - 자유롭게 사용, 수정, 배포 가능합니다.

## 지원

문제가 발생하거나 질문이 있으면:
1. [GitHub Issues](https://github.com/leechanhee/budget-manager/issues)에 보고
2. 기술 문서 확인: [docs/](docs/) 디렉토리

## 기여

이 프로젝트에 기여하고 싶으신 분은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고해주세요.

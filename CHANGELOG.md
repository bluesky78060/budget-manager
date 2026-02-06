# 변경 이력

모든 주요 변경 사항이 이 파일에 기록됩니다.

형식은 [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)을 참고하고,
버전 관리는 [Semantic Versioning](https://semver.org/spec/v2.0.0.html)을 따릅니다.

---

## [미발표]

### 계획 중인 기능

- 은행 API 연동 (자동 거래 동기화)
- 모바일 앱 (React Native)
- OCR 기능 (영수증 자동 인식)
- 다중 조직 지원
- 실시간 알림 (WebSocket)
- AI 기반 예산 추천

---

## [1.0.0] - 2025-02-06

### 추가됨

#### 예산 관리
- 연간 및 분기별 예산 편성 기능
- 예산 항목 계층 구조 (대분류 → 소분류)
- 예산 승인 워크플로우 (DRAFT → PENDING → APPROVED)
- 예산 실행률 조회 및 시각화
- 예산 항목별 필터링 및 검색

#### 지출 관리
- 지출 요청 작성 및 제출
- 영수증 파일 업로드 (단일/복수)
- 다단계 승인 프로세스 (요청자 → 팀장 → 회계)
- 지출 상태 추적 (PENDING → APPROVED → PAID)
- 지출 목록 필터링, 검색, 정렬
- 긴급 지출 표시 및 우선순위 지정

#### 출납 관리
- 수입/지출 거래 기록
- 다양한 결제 수단 지원 (현금, 카드, 계좌이체)
- 자동 잔액 계산
- 현금출납부 형식의 거래 내역 조회
- 거래 날짜별 필터링

#### 보고서 및 분석
- 예산 실행률 분석 보고서
- 월별 수입/지출 추이 분석
- 카테고리별 지출 분석
- 결제 수단별 분석
- CSV 형식 내보내기
- 대시보드 요약 통계

#### 사용자 및 권한
- 역할 기반 접근 제어 (RBAC)
- 5가지 권한 등급 (ADMIN, ACCOUNTANT, LEADER, MEMBER, VIEWER)
- 팀 기반 조직 구조 지원
- 사용자 관리 기능 (생성, 수정, 삭제)
- NextAuth.js 기반 인증

#### 기술 기반
- Next.js 16 기반 풀스택 앱
- React 19 UI 라이브러리
- TypeScript 완전 지원
- PostgreSQL 16 관계형 데이터베이스
- Prisma ORM 데이터 접근
- Tailwind CSS + shadcn/ui 스타일링
- Recharts 데이터 시각화

#### 추가 기능
- 감사 로그 (모든 변경 이력 기록)
- 대시보드 (실시간 현황 표시)
- 모바일 반응형 디자인
- 다크 모드 지원 (next-themes)
- 토스트 알림 (Sonner)
- 폼 검증 (React Hook Form + Zod)

### 문서

#### 작성된 문서
- **README.md** - 프로젝트 개요 및 빠른 시작 가이드
- **docs/ARCHITECTURE.md** - 시스템 아키텍처 및 설계
- **docs/API.md** - 전체 REST API 레퍼런스
- **docs/DEPLOYMENT.md** - 배포 가이드 (Vercel, Docker, AWS)
- **CONTRIBUTING.md** - 개발자 기여 가이드
- **CHANGELOG.md** - 변경 이력 (본 파일)

### API 엔드포인트

#### 예산 API
- `GET /api/budgets` - 예산 목록 조회
- `POST /api/budgets` - 예산 생성
- `GET /api/budgets/:id` - 예산 상세 조회
- `PUT /api/budgets/:id` - 예산 수정
- `POST /api/budgets/:id/approve` - 예산 승인
- `POST /api/budgets/:id/reject` - 예산 반려

#### 지출 API
- `GET /api/expenses` - 지출 목록 조회
- `POST /api/expenses` - 지출 생성
- `GET /api/expenses/:id` - 지출 상세 조회
- `GET /api/expenses/pending-approvals` - 승인 대기 목록
- `POST /api/expenses/:id/approve` - 지출 승인
- `POST /api/expenses/:id/reject` - 지출 반려
- `POST /api/expenses/:id/cancel` - 지출 취소
- `GET /api/expenses/:id/approval-history` - 승인 이력
- `POST /api/expenses/:id/attachments` - 파일 업로드

#### 거래 API
- `GET /api/transactions` - 거래 목록 조회
- `POST /api/transactions` - 거래 생성
- `GET /api/transactions/:id` - 거래 상세 조회
- `PUT /api/transactions/:id` - 거래 수정
- `GET /api/transactions/summary` - 거래 요약
- `POST /api/transactions/from-expense` - 지출에서 거래 생성

#### 보고서 API
- `GET /api/reports/summary` - 전체 요약
- `GET /api/reports/budget-execution` - 예산 실행률
- `GET /api/reports/income-expense` - 수입/지출 현황
- `GET /api/reports/category` - 카테고리별 분석
- `GET /api/reports/by-category` - 카테고리별 추이
- `GET /api/reports/payment-method` - 결제 수단별 분석
- `POST /api/reports/export` - 보고서 내보내기

#### 기타 API
- `GET /api/users` - 사용자 목록
- `POST /api/users` - 사용자 생성
- `GET /api/budget-categories` - 예산 항목 조회
- `POST /api/budget-categories` - 예산 항목 생성
- `POST /api/attachments` - 파일 업로드
- `GET /api/dashboard` - 대시보드 데이터
- `GET /api/auth/session` - 현재 세션

---

## [0.1.0] - 2025-01-01

### 추가됨

- 프로젝트 초기 구성
- Next.js 프로젝트 생성
- 기본 디렉토리 구조 설정
- 필수 의존성 설치
- Prisma 스키마 정의
- 기본 레이아웃 및 페이지

---

## 버전 관리 정책

### Semantic Versioning (X.Y.Z)

- **X (Major)**: 호환되지 않는 변경
  - 예: API 엔드포인트 제거, 데이터베이스 스키마 대폭 변경

- **Y (Minor)**: 호환되는 기능 추가
  - 예: 새 기능, 새 API 엔드포인트

- **Z (Patch)**: 호환되는 버그 수정
  - 예: 버그 수정, 성능 개선

### 릴리스 주기

- **주요 버전**: 3-6개월
- **마이너 버전**: 2-4주
- **패치 버전**: 필요 시 즉시

---

## 향후 계획 (Roadmap)

### Phase 2 (2025년 상반기)

- [ ] 은행 API 연동
  - 자동 거래 동기화
  - 거래 매칭 기능
  - 자동 분류

- [ ] 고급 분석
  - 추이 분석
  - 이상 탐지
  - 예산 추천

- [ ] 협업 기능
  - 실시간 댓글
  - 멘션 알림
  - 변경 이력

### Phase 3 (2025년 하반기)

- [ ] 모바일 앱
  - React Native 앱
  - iOS/Android 지원
  - 오프라인 모드

- [ ] 통합
  - 회계 소프트웨어 연동
  - 클라우드 스토리지 연동
  - Email 통합

---

## 알려진 문제점

현재 버전에서 확인된 문제점:

### 일반
- 없음 (v1.0.0)

### 성능
- 대량 데이터 조회 시 응답 지연 (향후 페이지네이션 개선 예정)

### 브라우저
- IE11 미지원 (Edge 권장)

---

## 보안 패치 이력

| 버전 | 날짜 | 내용 |
|------|------|------|
| 1.0.0 | 2025-02-06 | 초기 릴리스 |

---

## 기여자

- 이찬희 (@leechanhee) - 프로젝트 리드

---

## 참고

- [GitHub Releases](https://github.com/leechanhee/budget-manager/releases)
- [GitHub Issues](https://github.com/leechanhee/budget-manager/issues)
- [프로젝트 기획서](docs/예산_통합_관리_시스템_기획서.md)

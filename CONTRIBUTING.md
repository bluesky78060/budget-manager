# 기여 가이드

먼저 이 프로젝트에 관심을 가져주셔서 감사합니다! 다양한 방식으로 기여할 수 있습니다.

## 기여 방법

### 1. 버그 리포트

버그를 발견하셨다면 GitHub Issues에 보고해주세요.

#### 버그 리포트 작성 가이드

```markdown
**설명**
버그에 대한 명확한 설명

**재현 단계**
1. ...
2. ...
3. ...

**예상 동작**
어떻게 작동해야 하는가

**실제 동작**
실제로 어떻게 작동하는가

**환경**
- OS: [예: Windows 10, macOS 13.0]
- Node.js 버전: [예: 20.0.0]
- 브라우저: [해당되는 경우]

**스크린샷**
필요하면 첨부
```

### 2. 기능 요청

새로운 기능을 제안하고 싶으시다면:

1. [GitHub Issues](https://github.com/leechanhee/budget-manager/issues)에서 기존 요청 확인
2. 새 Issue를 작성하고 `[FEATURE]` 태그 추가
3. 기능의 목적과 사용 사례를 설명

### 3. 코드 기여

코드를 직접 기여하고 싶으시다면 다음을 따라주세요.

---

## 개발 환경 설정

### 1단계: 저장소 포크 및 클론

```bash
# GitHub에서 저장소 포크
git clone https://github.com/YOUR_USERNAME/budget-manager.git
cd budget-manager

# Upstream 설정
git remote add upstream https://github.com/leechanhee/budget-manager.git
```

### 2단계: 의존성 설치

```bash
npm install
```

### 3단계: 환경 변수 설정

```bash
cp .env.example .env
```

개발 환경 `.env`:
```env
DATABASE_URL="postgresql://budget_user:budget_password@localhost:5432/budget_manager?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="dev-secret-key-change-in-production"
```

### 4단계: 데이터베이스 설정

```bash
# PostgreSQL 시작 (Docker)
docker-compose up -d db

# 마이그레이션 실행
npx prisma migrate dev

# Seed 데이터 로드
npx prisma db seed
```

### 5단계: 개발 서버 시작

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) 접속

---

## 개발 워크플로우

### 브랜치 생성

```bash
# main에서 최신 코드 가져오기
git fetch upstream
git checkout main
git merge upstream/main

# 기능 브랜치 생성 (명명 규칙: feature/기능-이름)
git checkout -b feature/add-expense-filter
```

### 브랜치 명명 규칙

- `feature/description` - 새 기능
- `fix/description` - 버그 수정
- `docs/description` - 문서 업데이트
- `refactor/description` - 코드 리팩토링
- `test/description` - 테스트 추가
- `chore/description` - 빌드, 의존성 등

### 코드 작성

#### 코딩 스타일

```typescript
// TSLint 규칙 준수
// prettier로 자동 포맷팅

// 좋은 예
const calculateBudgetUtilization = (spent: number, budget: number): number => {
  return (spent / budget) * 100;
};

// 나쁜 예
const calc = (s, b) => s / b * 100;
```

#### TypeScript 가이드

```typescript
// 타입 정의 필수
interface Budget {
  id: string;
  year: number;
  quarter?: number;
  amount: Decimal;
  status: BudgetStatus;
}

// any 타입 사용 금지
// 대신 unknown 또는 제네릭 사용

// 함수 반환 타입 명시
export function calculateUtilization(spent: number, budget: number): number {
  return (spent / budget) * 100;
}
```

#### 컴포넌트 작성 가이드

```typescript
'use client'; // 클라이언트 컴포넌트인 경우

import { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface BudgetCardProps {
  title: string;
  amount: number;
  utilization: number;
  children?: ReactNode;
}

export function BudgetCard({
  title,
  amount,
  utilization,
  children
}: BudgetCardProps) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-gray-600">${amount.toLocaleString()}</p>
      {children}
    </div>
  );
}
```

### 커밋 메시지

#### 커밋 메시지 형식

```
<type>(<scope>): <subject>

<body>

<footer>
```

#### 예시

```
feat(expenses): add bulk approval feature

- Implement checkbox selection in expense list
- Add batch approval endpoint
- Update UI to show selected count
- Add confirmation dialog before bulk action

Closes #123
```

#### 타입

- **feat**: 새 기능
- **fix**: 버그 수정
- **docs**: 문서 변경
- **style**: 코드 스타일 변경 (포맷팅, 세미콜론 등)
- **refactor**: 코드 리팩토링
- **perf**: 성능 개선
- **test**: 테스트 추가 또는 수정
- **chore**: 빌드, 의존성, CI/CD 등

### 린트 및 포맷팅

```bash
# ESLint 실행
npm run lint

# Prettier 포맷팅
npx prettier --write .

# 린트 에러 자동 수정
npm run lint -- --fix
```

### 테스트

```bash
# 테스트 실행 (구현 시)
npm test

# 커버리지 확인
npm test -- --coverage

# 특정 파일 테스트
npm test -- budgets.test.ts
```

---

## Pull Request 작성

### PR 체크리스트

PR을 작성하기 전에 다음을 확인하세요:

- [ ] 최신 main 브랜치에서 생성함
- [ ] 로컬에서 테스트함
- [ ] 린트 에러 없음 (`npm run lint`)
- [ ] 모든 테스트 통과 (`npm test`)
- [ ] 커밋 메시지가 명확함
- [ ] 타입스크립트 에러 없음 (`npm run type-check`)
- [ ] 변경 사항을 문서화함

### PR 작성 템플릿

```markdown
## 설명
이 PR이 해결하는 문제 또는 추가하는 기능에 대한 설명

## 변경 사항
- 변경 사항 1
- 변경 사항 2
- 변경 사항 3

## 관련 이슈
Closes #123

## 테스트 방법
1. ...
2. ...

## 스크린샷 (해당되는 경우)
[스크린샷 추가]

## 추가 정보
기타 필요한 정보
```

### PR 리뷰 과정

1. 자동 체크 실행 (린트, 테스트, 빌드)
2. 유지보수자의 코드 리뷰
3. 요청된 변경 사항 수정
4. Merge

---

## 데이터베이스 변경

데이터베이스 스키마를 변경할 때:

### 마이그레이션 생성

```bash
# Prisma 스키마 수정 후
npx prisma migrate dev --name add_new_field
```

### 마이그레이션 파일 검토

생성된 마이그레이션 파일을 확인하고 필요시 수정:

```bash
cat prisma/migrations/<timestamp>_add_new_field/migration.sql
```

### 마이그레이션 테스트

```bash
# 데이터베이스 리셋 (개발 환경만)
npx prisma migrate reset

# Seed 데이터 로드
npx prisma db seed

# 변경 사항 확인
npx prisma studio
```

---

## 문서 기여

### 문서 작성 가이드

- 명확하고 간결한 한국어 사용
- 코드 예시 포함
- 스크린샷/다이어그램 추가
- 목차 및 섹션 구조 명확히

### 문서 파일 위치

- `/docs` - 기술 문서
- `*.md` 파일 - 마크다운 형식

---

## 성능 및 보안 고려사항

### 성능

- N+1 쿼리 회피: Prisma 관계 최적화
- 불필요한 재렌더링 방지: React.memo, useMemo
- 번들 크기 모니터링: import 최소화
- 이미지 최적화: Next.js Image 컴포넌트 사용

### 보안

- 입력 검증: Zod 스키마 사용
- SQL 주입 방지: Prisma 파라미터화 쿼리
- XSS 방지: 사용자 입력 이스케이프
- CSRF 방지: NextAuth.js 보호
- 민감한 정보 로깅 금지

---

## 질문 및 지원

- GitHub Issues: 버그 리포트, 기능 요청
- GitHub Discussions: 일반적인 질문 및 토론
- 이메일: [유지보수자 이메일]

---

## 라이선스

이 프로젝트에 기여함으로써, 당신의 기여물은 MIT 라이선스 하에서 사용될 수 있음에 동의합니다.

---

## 코드 리뷰 가이드

### 리뷰어 관점

- 코드의 명확성과 유지보수성
- 테스트 커버리지
- 성능 영향
- 보안 문제
- 설계 패턴

### 리뷰 댓글 작성

```markdown
// 칭찬
Great work on the component structure!

// 개선 제안
Consider using `useMemo` here to prevent unnecessary recalculations.

// 질문
Why did you choose this approach instead of...?

// 필수 변경
This will cause a security vulnerability. Please use Zod validation.
```

---

## 리소스

- [Next.js 문서](https://nextjs.org/docs)
- [React 문서](https://react.dev)
- [TypeScript 핸드북](https://www.typescriptlang.org/docs/)
- [Prisma 문서](https://www.prisma.io/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## 감사합니다!

기여해주셔서 정말 감사합니다. 당신의 기여는 이 프로젝트를 더 좋게 만들어줍니다!

행복한 코딩!

# 배포 가이드

이 문서는 예산 통합 관리 시스템을 다양한 환경에 배포하는 방법을 설명합니다.

## 배포 옵션

1. **Vercel** (권장) - 가장 쉬운 방법
2. **Docker** - 자체 서버에 배포
3. **AWS** - 확장 가능한 클라우드 배포
4. **로컬 서버** - 온프레미스 배포

---

## 1. Vercel 배포 (권장)

Vercel은 Next.js 최적화 플랫폼으로, 가장 간단한 배포 방법입니다.

### 필수 조건

- GitHub/GitLab/Bitbucket 계정
- 리포지토리가 git으로 관리되어야 함

### 배포 단계

#### 1단계: Vercel 연결

1. [vercel.com](https://vercel.com)에 접속하여 가입
2. GitHub 계정과 연결
3. 프로젝트 저장소 선택

#### 2단계: 환경 변수 설정

Vercel 대시보드에서:

1. Project Settings → Environment Variables로 이동
2. 다음 변수들을 추가:

```
DATABASE_URL = postgresql://user:password@host:5432/budget_manager
NEXTAUTH_URL = https://your-domain.vercel.app
NEXTAUTH_SECRET = <generated-secret>
```

NEXTAUTH_SECRET 생성:
```bash
openssl rand -base64 32
```

#### 3단계: 데이터베이스 설정

**Option A: Vercel PostgreSQL (Beta)**
- Vercel 대시보드에서 Postgres 추가
- 자동으로 DATABASE_URL 설정됨

**Option B: 외부 PostgreSQL**
- AWS RDS, Supabase, 또는 기타 제공자 이용
- DATABASE_URL을 환경 변수로 설정

#### 4단계: 배포

```bash
# 수동 배포
vercel

# 자동 배포 (git push 시)
# GitHub에 push하면 자동으로 배포됨
git push origin main
```

#### 5단계: 데이터베이스 마이그레이션

배포 후 마이그레이션 실행:

```bash
# Vercel 대시보드의 Functions 탭에서 또는
vercel deploy --prod

# 또는 배포 후 수동으로
npm run db:migrate:deploy
```

### Vercel 프로덕션 URL

배포 완료 후:
- 프로덕션 URL: `https://<project-name>.vercel.app`
- 커스텀 도메인 설정 가능 (Project Settings → Domains)

### 자동 배포 설정

`.vercel/config.json`:
```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "env": {
    "DATABASE_URL": "@database_url",
    "NEXTAUTH_SECRET": "@nextauth_secret",
    "NEXTAUTH_URL": "@nextauth_url"
  }
}
```

---

## 2. Docker 배포

자체 서버에 Docker를 사용하여 배포합니다.

### 필수 조건

- Docker & Docker Compose 설치
- Linux 서버 (Ubuntu 20.04 이상 권장)
- 포트 3000, 5432 개방 (필요에 따라)

### Dockerfile 생성

```dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Runtime stage
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache dumb-init

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 3000

ENTRYPOINT ["dumb-init", "--"]
CMD ["npm", "start"]
```

### docker-compose.yml 설정

```yaml
version: '3.8'

services:
  app:
    build: .
    container_name: budget-manager-app
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://budget_user:budget_password@db:5432/budget_manager?schema=public
      NEXTAUTH_URL: http://localhost:3000
      NEXTAUTH_SECRET: ${NEXTAUTH_SECRET}
    depends_on:
      - db
    restart: unless-stopped
    volumes:
      - ./uploads:/app/uploads
    networks:
      - budget-network

  db:
    image: postgres:16-alpine
    container_name: budget-manager-db
    environment:
      POSTGRES_USER: budget_user
      POSTGRES_PASSWORD: budget_password
      POSTGRES_DB: budget_manager
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    networks:
      - budget-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U budget_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  nginx:
    image: nginx:alpine
    container_name: budget-manager-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - budget-network

volumes:
  postgres_data:

networks:
  budget-network:
    driver: bridge
```

### 배포 단계

#### 1단계: 서버 준비

```bash
# 서버 접속
ssh user@your-server

# 필수 도구 설치
sudo apt update
sudo apt install -y docker.io docker-compose git curl
sudo usermod -aG docker $USER

# 프로젝트 클론
git clone <repository-url>
cd budget-manager
```

#### 2단계: 환경 설정

```bash
# .env 파일 생성
cp .env.example .env

# 환경 변수 수정
nano .env
```

`.env`:
```env
NODE_ENV=production
DATABASE_URL=postgresql://budget_user:budget_password@db:5432/budget_manager?schema=public
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=<secure-random-secret>
```

#### 3단계: HTTPS 설정 (Let's Encrypt)

```bash
# Certbot 설치
sudo apt install certbot python3-certbot-nginx

# SSL 인증서 발급
sudo certbot certonly --standalone -d your-domain.com

# 인증서 경로: /etc/letsencrypt/live/your-domain.com/
```

#### 4단계: Nginx 설정

`nginx.conf`:
```nginx
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    upstream app {
        server app:3000;
    }

    # HTTP를 HTTPS로 리다이렉트
    server {
        listen 80;
        server_name your-domain.com;
        return 301 https://$server_name$request_uri;
    }

    # HTTPS 서버
    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        location / {
            proxy_pass http://app;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        client_max_body_size 100M;

        gzip on;
        gzip_types text/plain text/css text/javascript application/json;
    }
}
```

#### 5단계: 배포 실행

```bash
# 이미지 빌드 및 컨테이너 실행
docker-compose up -d

# 마이그레이션 실행
docker-compose exec app npx prisma migrate deploy

# Seed 데이터 로드 (선택사항)
docker-compose exec app npx prisma db seed

# 로그 확인
docker-compose logs -f app
```

### 모니터링 및 유지보수

```bash
# 컨테이너 상태 확인
docker-compose ps

# 로그 보기
docker-compose logs -f

# 컨테이너 재시작
docker-compose restart app

# 업데이트 배포
git pull origin main
docker-compose build --no-cache
docker-compose up -d

# 오래된 이미지 정리
docker system prune -a
```

---

## 3. AWS 배포

### 옵션 A: EC2 + RDS

#### EC2 인스턴스 설정

1. **인스턴스 생성**
   - AMI: Ubuntu 20.04 LTS
   - 인스턴스 타입: t3.medium (권장)
   - 스토리지: 30GB 이상

2. **보안 그룹 설정**
   - 포트 22 (SSH): 관리자 IP만
   - 포트 80 (HTTP): 모든 곳
   - 포트 443 (HTTPS): 모든 곳

3. **탄력적 IP 할당**

#### RDS 데이터베이스 설정

```bash
# AWS 콘솔에서:
1. RDS → 데이터베이스 생성
2. PostgreSQL 16 선택
3. 프리티어 또는 db.t3.micro 선택
4. 퍼블릭 액세스 가능: 예
5. VPC 보안 그룹: EC2와 동일 VPC
6. 초기 데이터베이스 이름: budget_manager
```

#### EC2 배포

```bash
# 위의 "Docker 배포" 섹션 참고
# DATABASE_URL을 RDS 엔드포인트로 설정
```

### 옵션 B: Elastic Beanstalk

```bash
# EB CLI 설치
pip install awsebcli

# 초기 설정
eb init -p "Node.js 20 running on 64bit Amazon Linux 2" budget-manager
eb create budget-manager-prod
eb deploy
```

---

## 4. 데이터베이스 마이그레이션 및 백업

### 마이그레이션 실행

```bash
# 최신 마이그레이션 적용
npx prisma migrate deploy

# 마이그레이션 상태 확인
npx prisma migrate status

# 특정 마이그레이션으로 롤백
npx prisma migrate resolve --rolled-back <migration_name>
```

### 데이터베이스 백업

```bash
# PostgreSQL 완전 백업
pg_dump budget_manager > backup_$(date +%Y%m%d_%H%M%S).sql

# 압축 백업
pg_dump --format=custom budget_manager > backup.dump

# 복구
pg_restore -d budget_manager backup.dump
```

### 자동 백업 설정 (AWS RDS)

```bash
# AWS 콘솔:
1. RDS → 데이터베이스 → 수정
2. 백업 보관 기간: 30일 설정
3. 백업 기간: 03:00-04:00 UTC 설정
4. 다중 AZ 배포: 프로덕션 권장
```

---

## 5. 성능 최적화

### CDN 설정

```bash
# CloudFlare 또는 AWS CloudFront 사용
# 정적 파일 캐싱: /public, .next
# TTL: 86400 (24시간)
```

### 데이터베이스 최적화

```bash
# 인덱스 분석
SELECT * FROM pg_stat_statements ORDER BY mean_exec_time DESC;

# 느린 쿼리 로그
ALTER SYSTEM SET log_min_duration_statement = 1000;  # 1초 이상
```

### 모니터링

```bash
# CloudWatch 알람 설정
# - CPU 사용률 > 80%
# - 메모리 사용률 > 80%
# - 데이터베이스 연결 > 80마크

# 로그 관리
# CloudWatch Logs에서 자동 수집
# 1주일 보관 정책
```

---

## 6. 보안 체크리스트

배포 전 확인사항:

- [ ] HTTPS 설정 (SSL/TLS)
- [ ] 강력한 NEXTAUTH_SECRET 설정
- [ ] 데이터베이스 암호 복잡성 (최소 16자)
- [ ] 방화벽 규칙 최소 권한 설정
- [ ] 정기적인 백업 자동화
- [ ] 로깅 및 모니터링 활성화
- [ ] 민감한 정보 환경 변수로 관리
- [ ] 정기적인 보안 업데이트

---

## 7. 트러블슈팅

### 데이터베이스 연결 실패

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**해결 방법:**
```bash
# 데이터베이스 상태 확인
docker-compose ps

# 데이터베이스 재시작
docker-compose restart db

# 로그 확인
docker-compose logs db
```

### 마이그레이션 실패

```
Error: The process has been killed
```

**해결 방법:**
```bash
# 마이그레이션 상태 확인
npx prisma migrate status

# 일관성 확인 및 수동 복구
npx prisma migrate resolve --rolled-back <migration_name>
```

### 높은 메모리 사용량

**해결 방법:**
```bash
# Node.js 힙 크기 제한
NODE_OPTIONS=--max_old_space_size=1024 npm start

# docker-compose.yml에 추가
environment:
  NODE_OPTIONS: --max_old_space_size=1024
```

### SSL/TLS 인증서 갱신

```bash
# Let's Encrypt 자동 갱신
sudo certbot renew --dry-run

# 또는 cron 작업으로 자동화
0 3 1 * * /usr/bin/certbot renew --quiet
```

---

## 8. 모니터링 및 로깅

### 애플리케이션 로깅

```typescript
// src/lib/logger.ts
import { pino } from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  timestamp: pino.stdTimeFunctions.isoTime,
  transport: {
    target: 'pino-pretty'
  }
});

export default logger;
```

### 에러 추적 (Sentry)

```bash
# 설치
npm install @sentry/nextjs

# 초기화
npx @sentry/wizard@latest --integration nextjs
```

---

## 요약

| 배포 방법 | 난이도 | 비용 | 권장 대상 |
|----------|--------|------|----------|
| Vercel | 매우 쉬움 | 저 | 스타트업, 소규모 팀 |
| Docker | 중간 | 중간 | 자체 서버 운영 조직 |
| AWS EC2 | 어려움 | 중간-높음 | 대규모 엔터프라이즈 |
| Elastic Beanstalk | 쉬움 | 중간-높음 | AWS 환경 |

시작 단계에서는 **Vercel**을 권장합니다. 규모가 커지면 **Docker**로 마이그레이션할 수 있습니다.

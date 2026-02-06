import { PrismaClient, Role, BudgetStatus, ExpenseStatus, TransactionType, PaymentMethod, ApprovalAction } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // 1. 관리자 계정 생성
  console.log('Creating admin account...');
  const adminPassword = await hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: '관리자',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`Admin created: ${admin.email}`);

  // 2. 테스트 사용자들 생성
  console.log('Creating test users...');
  const defaultPassword = await hash('test123', 12);

  const accountant = await prisma.user.upsert({
    where: { email: 'accountant@example.com' },
    update: {},
    create: {
      email: 'accountant@example.com',
      name: '회계담당',
      password: defaultPassword,
      role: Role.ACCOUNTANT,
    },
  });

  const leader = await prisma.user.upsert({
    where: { email: 'leader@example.com' },
    update: {},
    create: {
      email: 'leader@example.com',
      name: '팀장',
      password: defaultPassword,
      role: Role.LEADER,
    },
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@example.com' },
    update: {},
    create: {
      email: 'member@example.com',
      name: '팀원',
      password: defaultPassword,
      role: Role.MEMBER,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@example.com' },
    update: {},
    create: {
      email: 'viewer@example.com',
      name: '열람자',
      password: defaultPassword,
      role: Role.VIEWER,
    },
  });
  console.log('Test users created');

  // 3. 예산 카테고리 생성
  console.log('Creating budget categories...');

  // 인건비
  const hrCategory = await prisma.budgetCategory.upsert({
    where: { code: 'HR' },
    update: {},
    create: {
      name: '인건비',
      code: 'HR',
    },
  });

  // 운영비 (상위 카테고리)
  const opsCategory = await prisma.budgetCategory.upsert({
    where: { code: 'OPS' },
    update: {},
    create: {
      name: '운영비',
      code: 'OPS',
    },
  });

  // 운영비 하위 카테고리
  const opsOffice = await prisma.budgetCategory.upsert({
    where: { code: 'OPS-OFFICE' },
    update: {},
    create: {
      name: '사무용품',
      code: 'OPS-OFFICE',
      parentId: opsCategory.id,
    },
  });

  const opsComm = await prisma.budgetCategory.upsert({
    where: { code: 'OPS-COMM' },
    update: {},
    create: {
      name: '통신비',
      code: 'OPS-COMM',
      parentId: opsCategory.id,
    },
  });

  const opsRent = await prisma.budgetCategory.upsert({
    where: { code: 'OPS-RENT' },
    update: {},
    create: {
      name: '임차료',
      code: 'OPS-RENT',
      parentId: opsCategory.id,
    },
  });

  // 사업비 (상위 카테고리)
  const bizCategory = await prisma.budgetCategory.upsert({
    where: { code: 'BIZ' },
    update: {},
    create: {
      name: '사업비',
      code: 'BIZ',
    },
  });

  // 사업비 하위 카테고리
  const bizMkt = await prisma.budgetCategory.upsert({
    where: { code: 'BIZ-MKT' },
    update: {},
    create: {
      name: '마케팅',
      code: 'BIZ-MKT',
      parentId: bizCategory.id,
    },
  });

  const bizTravel = await prisma.budgetCategory.upsert({
    where: { code: 'BIZ-TRAVEL' },
    update: {},
    create: {
      name: '출장비',
      code: 'BIZ-TRAVEL',
      parentId: bizCategory.id,
    },
  });

  // 복리후생
  const welfareCategory = await prisma.budgetCategory.upsert({
    where: { code: 'WELFARE' },
    update: {},
    create: {
      name: '복리후생',
      code: 'WELFARE',
    },
  });

  console.log('Budget categories created');

  // 4. 2025년 예산 편성
  console.log('Creating 2025 budgets...');
  const currentYear = 2025;

  const budgets = [
    { categoryId: hrCategory.id, amount: 500000000, quarter: null }, // 5억
    { categoryId: opsOffice.id, amount: 10000000, quarter: 1 }, // 1천만
    { categoryId: opsOffice.id, amount: 10000000, quarter: 2 },
    { categoryId: opsOffice.id, amount: 10000000, quarter: 3 },
    { categoryId: opsOffice.id, amount: 10000000, quarter: 4 },
    { categoryId: opsComm.id, amount: 5000000, quarter: 1 }, // 5백만
    { categoryId: opsComm.id, amount: 5000000, quarter: 2 },
    { categoryId: opsComm.id, amount: 5000000, quarter: 3 },
    { categoryId: opsComm.id, amount: 5000000, quarter: 4 },
    { categoryId: opsRent.id, amount: 30000000, quarter: 1 }, // 3천만
    { categoryId: opsRent.id, amount: 30000000, quarter: 2 },
    { categoryId: opsRent.id, amount: 30000000, quarter: 3 },
    { categoryId: opsRent.id, amount: 30000000, quarter: 4 },
    { categoryId: bizMkt.id, amount: 50000000, quarter: 1 }, // 5천만
    { categoryId: bizMkt.id, amount: 50000000, quarter: 2 },
    { categoryId: bizMkt.id, amount: 80000000, quarter: 3 },
    { categoryId: bizMkt.id, amount: 70000000, quarter: 4 },
    { categoryId: bizTravel.id, amount: 15000000, quarter: 1 }, // 1천5백만
    { categoryId: bizTravel.id, amount: 20000000, quarter: 2 },
    { categoryId: bizTravel.id, amount: 25000000, quarter: 3 },
    { categoryId: bizTravel.id, amount: 20000000, quarter: 4 },
    { categoryId: welfareCategory.id, amount: 40000000, quarter: null }, // 4천만 (연간)
  ];

  for (const budget of budgets) {
    // Handle null quarter separately due to unique constraint
    if (budget.quarter === null) {
      const existing = await prisma.budget.findFirst({
        where: {
          year: currentYear,
          quarter: null,
          categoryId: budget.categoryId,
        },
      });
      if (!existing) {
        await prisma.budget.create({
          data: {
            year: currentYear,
            quarter: null,
            categoryId: budget.categoryId,
            amount: budget.amount,
            status: BudgetStatus.APPROVED,
          },
        });
      }
    } else {
      await prisma.budget.upsert({
        where: {
          year_quarter_categoryId: {
            year: currentYear,
            quarter: budget.quarter,
            categoryId: budget.categoryId,
          },
        },
        update: {},
        create: {
          year: currentYear,
          quarter: budget.quarter,
          categoryId: budget.categoryId,
          amount: budget.amount,
          status: BudgetStatus.APPROVED,
        },
      });
    }
  }
  console.log('Budgets created');

  // 5. 샘플 지출 요청 생성
  console.log('Creating sample expenses...');

  const expenses = [
    {
      title: '노트북 구매',
      description: '신입 사원용 맥북 프로 16인치',
      amount: 3500000,
      categoryId: opsOffice.id,
      requesterId: member.id,
      status: ExpenseStatus.APPROVED,
      isUrgent: false,
    },
    {
      title: '사무실 월세',
      description: '2025년 2월 사무실 임차료',
      amount: 30000000,
      categoryId: opsRent.id,
      requesterId: accountant.id,
      status: ExpenseStatus.PAID,
      isUrgent: false,
    },
    {
      title: 'Google Ads 광고비',
      description: '1분기 온라인 광고 집행',
      amount: 15000000,
      categoryId: bizMkt.id,
      requesterId: leader.id,
      status: ExpenseStatus.APPROVED,
      isUrgent: false,
    },
    {
      title: '프린터 토너 구매',
      description: 'HP 정품 토너 10개',
      amount: 500000,
      categoryId: opsOffice.id,
      requesterId: member.id,
      status: ExpenseStatus.APPROVED,
      isUrgent: false,
    },
    {
      title: 'CES 2025 출장비',
      description: '라스베가스 CES 참가 (2인)',
      amount: 8000000,
      categoryId: bizTravel.id,
      requesterId: leader.id,
      status: ExpenseStatus.APPROVED,
      isUrgent: true,
    },
    {
      title: '직원 건강검진',
      description: '전 직원 종합검진 (20명)',
      amount: 6000000,
      categoryId: welfareCategory.id,
      requesterId: accountant.id,
      status: ExpenseStatus.APPROVED,
      isUrgent: false,
    },
    {
      title: '사무용품 정기 구매',
      description: '복사지, 볼펜, 포스트잇 등',
      amount: 350000,
      categoryId: opsOffice.id,
      requesterId: member.id,
      status: ExpenseStatus.PENDING,
      isUrgent: false,
    },
    {
      title: '회사 핸드폰 요금',
      description: '2025년 1월 법인 핸드폰 요금',
      amount: 2500000,
      categoryId: opsComm.id,
      requesterId: accountant.id,
      status: ExpenseStatus.APPROVED,
      isUrgent: false,
    },
    {
      title: '마케팅 컨설팅',
      description: 'Q1 마케팅 전략 수립 컨설팅',
      amount: 12000000,
      categoryId: bizMkt.id,
      requesterId: leader.id,
      status: ExpenseStatus.PENDING,
      isUrgent: false,
    },
    {
      title: '긴급 장비 수리',
      description: '서버 냉각 시스템 긴급 수리',
      amount: 2800000,
      categoryId: opsCategory.id,
      requesterId: member.id,
      status: ExpenseStatus.PENDING,
      isUrgent: true,
    },
  ];

  const createdExpenses = [];
  for (const expense of expenses) {
    const created = await prisma.expense.create({
      data: expense,
    });
    createdExpenses.push(created);
  }
  console.log('Sample expenses created');

  // 6. 승인 이력 생성 (승인된 지출에 대해)
  console.log('Creating approval records...');

  const approvedExpenses = createdExpenses.filter(e =>
    e.status === ExpenseStatus.APPROVED || e.status === ExpenseStatus.PAID
  );

  for (const expense of approvedExpenses) {
    // 팀장 승인
    await prisma.approval.create({
      data: {
        expenseId: expense.id,
        approverId: leader.id,
        status: ApprovalAction.APPROVED,
        comment: '승인합니다.',
        step: 1,
      },
    });

    // 회계 담당 승인
    await prisma.approval.create({
      data: {
        expenseId: expense.id,
        approverId: accountant.id,
        status: ApprovalAction.APPROVED,
        comment: '예산 확인 완료. 승인합니다.',
        step: 2,
      },
    });
  }
  console.log('Approval records created');

  // 7. 샘플 출납 기록 생성
  console.log('Creating sample transactions...');

  const transactions = [
    // 초기 입금
    {
      date: new Date('2025-01-02'),
      type: TransactionType.INCOME,
      amount: 1000000000, // 10억
      description: '2025년 1분기 예산 입금',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 1000000000,
    },
    // 월세 지출
    {
      date: new Date('2025-01-05'),
      type: TransactionType.EXPENSE,
      amount: 30000000,
      description: '1월 사무실 임차료',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 970000000,
      expenseId: createdExpenses[1].id,
    },
    // 통신비
    {
      date: new Date('2025-01-10'),
      type: TransactionType.EXPENSE,
      amount: 2500000,
      description: '법인 핸드폰 요금',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 967500000,
      expenseId: createdExpenses[7].id,
    },
    // 노트북 구매
    {
      date: new Date('2025-01-15'),
      type: TransactionType.EXPENSE,
      amount: 3500000,
      description: '노트북 구매',
      paymentMethod: PaymentMethod.CARD,
      balance: 964000000,
      expenseId: createdExpenses[0].id,
    },
    // 프린터 토너
    {
      date: new Date('2025-01-20'),
      type: TransactionType.EXPENSE,
      amount: 500000,
      description: '프린터 토너 구매',
      paymentMethod: PaymentMethod.CARD,
      balance: 963500000,
      expenseId: createdExpenses[3].id,
    },
    // 출장비
    {
      date: new Date('2025-01-25'),
      type: TransactionType.EXPENSE,
      amount: 8000000,
      description: 'CES 2025 출장비',
      paymentMethod: PaymentMethod.CARD,
      balance: 955500000,
      expenseId: createdExpenses[4].id,
    },
    // 건강검진
    {
      date: new Date('2025-01-28'),
      type: TransactionType.EXPENSE,
      amount: 6000000,
      description: '직원 건강검진',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 949500000,
      expenseId: createdExpenses[5].id,
    },
    // 추가 입금
    {
      date: new Date('2025-02-01'),
      type: TransactionType.INCOME,
      amount: 50000000,
      description: '긴급 예산 추가 입금',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 999500000,
    },
    // 2월 월세
    {
      date: new Date('2025-02-05'),
      type: TransactionType.EXPENSE,
      amount: 30000000,
      description: '2월 사무실 임차료',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 969500000,
    },
    // 광고비
    {
      date: new Date('2025-02-10'),
      type: TransactionType.EXPENSE,
      amount: 15000000,
      description: 'Google Ads 광고비',
      paymentMethod: PaymentMethod.TRANSFER,
      balance: 954500000,
      expenseId: createdExpenses[2].id,
    },
  ];

  for (const transaction of transactions) {
    await prisma.transaction.create({
      data: transaction,
    });
  }
  console.log('Sample transactions created');

  // 8. 감사 로그 샘플
  console.log('Creating audit logs...');

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'CREATE',
      tableName: 'budgets',
      recordId: 'seed-budget',
      newData: { year: 2025, status: 'APPROVED' },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: accountant.id,
      action: 'APPROVE',
      tableName: 'expenses',
      recordId: createdExpenses[0].id,
      oldData: { status: 'PENDING' },
      newData: { status: 'APPROVED' },
    },
  });

  console.log('Audit logs created');

  console.log('\n=================================');
  console.log('Seed completed successfully!');
  console.log('=================================');
  console.log('\nTest accounts:');
  console.log('- admin@example.com / admin123 (ADMIN)');
  console.log('- accountant@example.com / test123 (ACCOUNTANT)');
  console.log('- leader@example.com / test123 (LEADER)');
  console.log('- member@example.com / test123 (MEMBER)');
  console.log('- viewer@example.com / test123 (VIEWER)');
  console.log('\nData created:');
  console.log('- 8 budget categories (with hierarchy)');
  console.log('- 22 budget allocations for 2025');
  console.log('- 10 sample expenses');
  console.log('- 10 sample transactions');
  console.log('- Approval records');
  console.log('=================================\n');
}

main()
  .catch((e) => {
    console.error('Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

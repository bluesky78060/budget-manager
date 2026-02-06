import { prisma } from "@/lib/db";
import { Prisma, TransactionType } from "@prisma/client";

/**
 * Balance calculation utilities for Transaction management
 */

/**
 * Get current balance from the latest transaction
 * @returns Current balance as Decimal, or 0 if no transactions exist
 */
export async function getCurrentBalance(): Promise<Prisma.Decimal> {
  const latestTransaction = await prisma.transaction.findFirst({
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: { balance: true },
  });

  return latestTransaction?.balance ?? new Prisma.Decimal(0);
}

/**
 * Recalculate balances for all transactions from a specific date onwards
 * Used after editing or deleting transactions to maintain balance integrity
 * @param fromDate - The date to start recalculation from
 */
export async function recalculateBalances(fromDate: Date): Promise<void> {
  // Get the balance from the last transaction before fromDate
  const previousTransaction = await prisma.transaction.findFirst({
    where: {
      date: {
        lt: fromDate,
      },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: { balance: true },
  });

  let runningBalance = previousTransaction?.balance ?? new Prisma.Decimal(0);

  // Get all transactions from fromDate onwards, ordered by date ascending
  const transactionsToUpdate = await prisma.transaction.findMany({
    where: {
      date: {
        gte: fromDate,
      },
    },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  // Recalculate and update each transaction's balance in order
  for (const transaction of transactionsToUpdate) {
    // Calculate new balance
    if (transaction.type === TransactionType.INCOME) {
      runningBalance = runningBalance.add(transaction.amount);
    } else {
      runningBalance = runningBalance.sub(transaction.amount);
    }

    // Update transaction with new balance
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: { balance: runningBalance },
    });
  }
}

/**
 * Calculate new balance for a transaction being created
 * @param type - Transaction type (INCOME or EXPENSE)
 * @param amount - Transaction amount
 * @returns The new balance after this transaction
 */
export async function calculateNewBalance(
  type: TransactionType,
  amount: Prisma.Decimal
): Promise<Prisma.Decimal> {
  const currentBalance = await getCurrentBalance();

  if (type === TransactionType.INCOME) {
    return currentBalance.add(amount);
  } else {
    return currentBalance.sub(amount);
  }
}

/**
 * Get balance at a specific date
 * Useful for historical balance queries
 * @param date - The date to get balance for
 * @returns Balance at the end of the specified date
 */
export async function getBalanceAtDate(date: Date): Promise<Prisma.Decimal> {
  const transaction = await prisma.transaction.findFirst({
    where: {
      date: {
        lte: date,
      },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: { balance: true },
  });

  return transaction?.balance ?? new Prisma.Decimal(0);
}

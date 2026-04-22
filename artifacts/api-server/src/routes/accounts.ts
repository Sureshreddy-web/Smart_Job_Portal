import { Router, type IRouter } from "express";
import { z } from "zod";
import { db, accounts, transactions } from "@workspace/db";
import { eq, or, desc } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.use(requireAuth);

function generateAccountNumber(): string {
  let s = "AC";
  for (let i = 0; i < 10; i++) s += Math.floor(Math.random() * 10).toString();
  return s;
}

router.post("/accounts", async (req, res) => {
  const userId = req.user!.id;
  const accountNumber = generateAccountNumber();
  const inserted = await db.insert(accounts).values({ userId, accountNumber, balance: "0.00" }).returning();
  res.json(inserted[0]);
});

router.get("/accounts", async (req, res) => {
  const userId = req.user!.id;
  const list = await db.select().from(accounts).where(eq(accounts.userId, userId));
  res.json(list);
});

router.get("/accounts/:id", async (req, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);
  const found = await db.select().from(accounts).where(eq(accounts.accountId, id)).limit(1);
  if (found.length === 0) return res.status(404).json({ error: true, message: "Account not found" });
  const a = found[0]!;
  if (a.userId !== userId && req.user!.role !== "ADMIN") {
    return res.status(403).json({ error: true, message: "You do not own this account" });
  }
  res.json(a);
});

const amountSchema = z.object({
  accountId: z.number().int().positive(),
  amount: z.number().positive(),
});

router.post("/accounts/deposit", async (req, res) => {
  const parsed = amountSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: true, message: "Invalid input" });
  const userId = req.user!.id;
  const { accountId, amount } = parsed.data;

  const result = await db.transaction(async (tx) => {
    const found = await tx.select().from(accounts).where(eq(accounts.accountId, accountId)).limit(1);
    if (found.length === 0) throw { status: 404, message: "Account not found" };
    const a = found[0]!;
    if (a.userId !== userId) throw { status: 403, message: "You do not own this account" };
    const newBalance = (Number(a.balance) + amount).toFixed(2);
    await tx.update(accounts).set({ balance: newBalance }).where(eq(accounts.accountId, accountId));
    await tx.insert(transactions).values({ toAccount: accountId, amount: amount.toFixed(2), type: "DEPOSIT" });
    return { ...a, balance: newBalance };
  }).catch((e) => e);

  if (result && result.status) return res.status(result.status).json({ error: true, message: result.message });
  res.json(result);
});

router.post("/accounts/withdraw", async (req, res) => {
  const parsed = amountSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: true, message: "Invalid input" });
  const userId = req.user!.id;
  const { accountId, amount } = parsed.data;

  const result = await db.transaction(async (tx) => {
    const found = await tx.select().from(accounts).where(eq(accounts.accountId, accountId)).limit(1);
    if (found.length === 0) throw { status: 404, message: "Account not found" };
    const a = found[0]!;
    if (a.userId !== userId) throw { status: 403, message: "You do not own this account" };
    if (Number(a.balance) < amount) throw { status: 400, message: "Insufficient balance" };
    const newBalance = (Number(a.balance) - amount).toFixed(2);
    await tx.update(accounts).set({ balance: newBalance }).where(eq(accounts.accountId, accountId));
    await tx.insert(transactions).values({ fromAccount: accountId, amount: amount.toFixed(2), type: "WITHDRAW" });
    return { ...a, balance: newBalance };
  }).catch((e) => e);

  if (result && result.status) return res.status(result.status).json({ error: true, message: result.message });
  res.json(result);
});

const transferSchema = z.object({
  fromAccountId: z.number().int().positive(),
  toAccountId: z.number().int().positive(),
  amount: z.number().positive(),
});

router.post("/accounts/transfer", async (req, res) => {
  const parsed = transferSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: true, message: "Invalid input" });
  const userId = req.user!.id;
  const { fromAccountId, toAccountId, amount } = parsed.data;
  if (fromAccountId === toAccountId) {
    return res.status(400).json({ error: true, message: "Cannot transfer to the same account" });
  }

  const result = await db.transaction(async (tx) => {
    const fromArr = await tx.select().from(accounts).where(eq(accounts.accountId, fromAccountId)).limit(1);
    if (fromArr.length === 0) throw { status: 404, message: "Source account not found" };
    const from = fromArr[0]!;
    if (from.userId !== userId) throw { status: 403, message: "You do not own the source account" };

    const toArr = await tx.select().from(accounts).where(eq(accounts.accountId, toAccountId)).limit(1);
    if (toArr.length === 0) throw { status: 404, message: "Destination account not found" };
    const to = toArr[0]!;

    if (Number(from.balance) < amount) throw { status: 400, message: "Insufficient balance" };

    const newFrom = (Number(from.balance) - amount).toFixed(2);
    const newTo = (Number(to.balance) + amount).toFixed(2);
    await tx.update(accounts).set({ balance: newFrom }).where(eq(accounts.accountId, fromAccountId));
    await tx.update(accounts).set({ balance: newTo }).where(eq(accounts.accountId, toAccountId));
    await tx.insert(transactions).values({
      fromAccount: fromAccountId,
      toAccount: toAccountId,
      amount: amount.toFixed(2),
      type: "TRANSFER",
    });
    return { ok: true };
  }).catch((e) => e);

  if (result && result.status) return res.status(result.status).json({ error: true, message: result.message });
  res.json(result);
});

router.get("/accounts/:id/transactions", async (req, res) => {
  const userId = req.user!.id;
  const id = Number(req.params.id);
  const found = await db.select().from(accounts).where(eq(accounts.accountId, id)).limit(1);
  if (found.length === 0) return res.status(404).json({ error: true, message: "Account not found" });
  if (found[0]!.userId !== userId && req.user!.role !== "ADMIN") {
    return res.status(403).json({ error: true, message: "You do not own this account" });
  }
  const list = await db
    .select()
    .from(transactions)
    .where(or(eq(transactions.fromAccount, id), eq(transactions.toAccount, id)))
    .orderBy(desc(transactions.date));
  res.json(list);
});

export default router;

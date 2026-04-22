import {
  pgTable,
  serial,
  bigserial,
  bigint,
  varchar,
  text,
  numeric,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  password: text("password").notNull(),
  role: varchar("role", { length: 20 }).notNull().default("USER"),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow().notNull(),
});

export const accounts = pgTable("accounts", {
  accountId: bigserial("account_id", { mode: "number" }).primaryKey(),
  userId: bigint("user_id", { mode: "number" }).notNull(),
  accountNumber: varchar("account_number", { length: 20 }).notNull().unique(),
  balance: numeric("balance", { precision: 15, scale: 2 }).notNull().default("0.00"),
  createdAt: timestamp("created_at", { withTimezone: false }).defaultNow().notNull(),
});

export const transactions = pgTable("transactions", {
  txnId: bigserial("txn_id", { mode: "number" }).primaryKey(),
  fromAccount: bigint("from_account", { mode: "number" }),
  toAccount: bigint("to_account", { mode: "number" }),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  date: timestamp("date", { withTimezone: false }).defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Account = typeof accounts.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;

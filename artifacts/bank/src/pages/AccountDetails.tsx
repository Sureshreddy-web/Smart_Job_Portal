import { useEffect, useState, type FormEvent } from "react";
import { Link, useRoute } from "wouter";
import { api } from "@/lib/api";
import Alert from "@/components/Alert";

interface Account {
  accountId: number;
  userId: number;
  accountNumber: string;
  balance: string;
}

export default function AccountDetails() {
  const [match, params] = useRoute<{ id: string }>("/account/:id");
  const id = params?.id;
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [depositAmt, setDepositAmt] = useState("");
  const [withdrawAmt, setWithdrawAmt] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferAmt, setTransferAmt] = useState("");

  const load = async () => {
    if (!id) return;
    try {
      const data = await api<Account>(`/accounts/${id}`);
      setAccount(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const handle = async (fn: () => Promise<void>) => {
    setError(""); setMessage("");
    try { await fn(); load(); } catch (err: any) { setError(err.message); }
  };

  const onDeposit = (e: FormEvent) => {
    e.preventDefault();
    handle(async () => {
      await api("/accounts/deposit", {
        method: "POST",
        body: JSON.stringify({ accountId: Number(id), amount: Number(depositAmt) }),
      });
      setMessage("Deposit successful"); setDepositAmt("");
    });
  };

  const onWithdraw = (e: FormEvent) => {
    e.preventDefault();
    handle(async () => {
      await api("/accounts/withdraw", {
        method: "POST",
        body: JSON.stringify({ accountId: Number(id), amount: Number(withdrawAmt) }),
      });
      setMessage("Withdrawal successful"); setWithdrawAmt("");
    });
  };

  const onTransfer = (e: FormEvent) => {
    e.preventDefault();
    handle(async () => {
      await api("/accounts/transfer", {
        method: "POST",
        body: JSON.stringify({
          fromAccountId: Number(id),
          toAccountId: Number(transferTo),
          amount: Number(transferAmt),
        }),
      });
      setMessage("Transfer successful"); setTransferTo(""); setTransferAmt("");
    });
  };

  if (!match) return null;
  if (!account) return <div className="max-w-4xl mx-auto px-6 py-8 text-slate-500">Loading...</div>;

  const inputCls = "w-full px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link href="/dashboard" className="text-sm text-blue-700 hover:underline">&larr; Back to Dashboard</Link>

      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-2xl p-8 mt-4 mb-6 shadow-sm">
        <div className="text-xs uppercase tracking-wider text-blue-100 mb-1">Account #{account.accountNumber}</div>
        <div className="text-4xl font-semibold mt-2">${Number(account.balance).toFixed(2)}</div>
        <div className="text-sm text-blue-100 mt-2">Account ID: {account.accountId}</div>
        <Link href={`/account/${id}/transactions`} className="inline-block mt-4 px-3 py-1.5 rounded-md bg-white/10 text-sm text-white hover:bg-white/20 border border-white/20">
          View transaction history →
        </Link>
      </div>

      {message && <Alert kind="success">{message}</Alert>}
      {error && <Alert kind="error">{error}</Alert>}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <form onSubmit={onDeposit} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-3">Deposit</h3>
          <input type="number" step="0.01" min="0.01" placeholder="Amount"
            value={depositAmt} onChange={(e) => setDepositAmt(e.target.value)}
            required className={inputCls + " mb-3"} />
          <button className="w-full py-2 rounded-md bg-green-600 text-white font-medium hover:bg-green-700">Deposit</button>
        </form>

        <form onSubmit={onWithdraw} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-3">Withdraw</h3>
          <input type="number" step="0.01" min="0.01" placeholder="Amount"
            value={withdrawAmt} onChange={(e) => setWithdrawAmt(e.target.value)}
            required className={inputCls + " mb-3"} />
          <button className="w-full py-2 rounded-md bg-amber-600 text-white font-medium hover:bg-amber-700">Withdraw</button>
        </form>

        <form onSubmit={onTransfer} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-3">Transfer</h3>
          <input type="number" placeholder="To account ID"
            value={transferTo} onChange={(e) => setTransferTo(e.target.value)}
            required className={inputCls + " mb-2"} />
          <input type="number" step="0.01" min="0.01" placeholder="Amount"
            value={transferAmt} onChange={(e) => setTransferAmt(e.target.value)}
            required className={inputCls + " mb-3"} />
          <button className="w-full py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700">Transfer</button>
        </form>
      </div>
    </div>
  );
}

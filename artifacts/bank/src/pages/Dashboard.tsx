import { useEffect, useState } from "react";
import { Link } from "wouter";
import { api } from "@/lib/api";
import Alert from "@/components/Alert";

interface Account {
  accountId: number;
  userId: number;
  accountNumber: string;
  balance: string;
  createdAt: string;
}

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await api<Account[]>("/accounts");
      setAccounts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    setError(""); setMessage("");
    try {
      await api("/accounts", { method: "POST" });
      setMessage("Account created successfully");
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const total = accounts.reduce((s, a) => s + Number(a.balance), 0);

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Your accounts</h1>
          <p className="text-slate-500 mt-1">Total balance: <span className="font-medium text-slate-900">${total.toFixed(2)}</span></p>
        </div>
        <button onClick={create} className="px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700">
          + Open new account
        </button>
      </div>

      {message && <Alert kind="success">{message}</Alert>}
      {error && <Alert kind="error">{error}</Alert>}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : accounts.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <p className="text-slate-600 mb-4">You don't have any accounts yet.</p>
          <button onClick={create} className="px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700">
            Open your first account
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((a) => (
            <div key={a.accountId} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="text-xs uppercase tracking-wider text-slate-500 mb-1">Account</div>
              <div className="font-mono text-sm text-slate-700 mb-4">#{a.accountNumber}</div>
              <div className="text-3xl font-semibold text-slate-900 mb-1">${Number(a.balance).toFixed(2)}</div>
              <div className="text-xs text-slate-500 mb-5">Account ID: {a.accountId}</div>
              <div className="flex gap-2">
                <Link href={`/account/${a.accountId}`} className="flex-1 text-center px-3 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
                  Manage
                </Link>
                <Link href={`/account/${a.accountId}/transactions`} className="flex-1 text-center px-3 py-2 rounded-md border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50">
                  History
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

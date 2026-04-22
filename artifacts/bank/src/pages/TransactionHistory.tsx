import { useEffect, useState } from "react";
import { Link, useRoute } from "wouter";
import { api } from "@/lib/api";
import Alert from "@/components/Alert";

interface Txn {
  txnId: number;
  fromAccount: number | null;
  toAccount: number | null;
  amount: string;
  type: string;
  date: string;
}

export default function TransactionHistory() {
  const [match, params] = useRoute<{ id: string }>("/account/:id/transactions");
  const id = params?.id;
  const [txns, setTxns] = useState<Txn[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const data = await api<Txn[]>(`/accounts/${id}/transactions`);
        setTxns(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const badge = (type: string) => {
    const map: Record<string, string> = {
      DEPOSIT: "bg-green-100 text-green-800",
      WITHDRAW: "bg-amber-100 text-amber-800",
      TRANSFER: "bg-blue-100 text-blue-800",
    };
    return <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${map[type] || "bg-slate-100 text-slate-800"}`}>{type}</span>;
  };

  if (!match) return null;

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link href={`/account/${id}`} className="text-sm text-blue-700 hover:underline">&larr; Back to Account</Link>
      <h2 className="text-2xl font-semibold text-slate-900 mt-3 mb-6">Transaction history</h2>

      {error && <Alert kind="error">{error}</Alert>}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : txns.length === 0 ? (
        <Alert kind="info">No transactions yet.</Alert>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3">ID</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">From</th>
                <th className="text-left px-4 py-3">To</th>
                <th className="text-right px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {txns.map((t) => (
                <tr key={t.txnId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{t.txnId}</td>
                  <td className="px-4 py-3">{badge(t.type)}</td>
                  <td className="px-4 py-3 text-slate-700">{t.fromAccount ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-700">{t.toAccount ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900">${Number(t.amount).toFixed(2)}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(t.date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

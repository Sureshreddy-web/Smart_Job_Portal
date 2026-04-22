import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const TransactionHistory = () => {
  const { id } = useParams();
  const [txns, setTxns] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/accounts/${id}/transactions`);
        setTxns(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load transactions');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const badge = (type) => {
    const map = { DEPOSIT: 'success', WITHDRAW: 'warning', TRANSFER: 'info' };
    return <span className={`badge bg-${map[type] || 'secondary'}`}>{type}</span>;
  };

  return (
    <div className="container">
      <Link to={`/account/${id}`} className="btn btn-link mb-3">&larr; Back to Account</Link>
      <h3 className="mb-3">Transaction History</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {loading ? (
        <p>Loading...</p>
      ) : txns.length === 0 ? (
        <div className="alert alert-info">No transactions yet.</div>
      ) : (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table mb-0">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => (
                  <tr key={t.txnId}>
                    <td>{t.txnId}</td>
                    <td>{badge(t.type)}</td>
                    <td>{t.fromAccount ?? '-'}</td>
                    <td>{t.toAccount ?? '-'}</td>
                    <td>${Number(t.amount).toFixed(2)}</td>
                    <td>{new Date(t.date).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;

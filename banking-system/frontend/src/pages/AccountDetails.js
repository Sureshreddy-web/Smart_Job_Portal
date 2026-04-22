import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const AccountDetails = () => {
  const { id } = useParams();
  const [account, setAccount] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [depositAmt, setDepositAmt] = useState('');
  const [withdrawAmt, setWithdrawAmt] = useState('');
  const [transferTo, setTransferTo] = useState('');
  const [transferAmt, setTransferAmt] = useState('');

  const load = async () => {
    try {
      const { data } = await api.get(`/accounts/${id}`);
      setAccount(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load account');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const handle = async (fn) => {
    setError(''); setMessage('');
    try {
      await fn();
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const onDeposit = (e) => {
    e.preventDefault();
    handle(async () => {
      await api.post('/accounts/deposit', { accountId: Number(id), amount: Number(depositAmt) });
      setMessage('Deposit successful');
      setDepositAmt('');
    });
  };

  const onWithdraw = (e) => {
    e.preventDefault();
    handle(async () => {
      await api.post('/accounts/withdraw', { accountId: Number(id), amount: Number(withdrawAmt) });
      setMessage('Withdrawal successful');
      setWithdrawAmt('');
    });
  };

  const onTransfer = (e) => {
    e.preventDefault();
    handle(async () => {
      await api.post('/accounts/transfer', {
        fromAccountId: Number(id),
        toAccountId: Number(transferTo),
        amount: Number(transferAmt),
      });
      setMessage('Transfer successful');
      setTransferTo('');
      setTransferAmt('');
    });
  };

  if (!account) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <Link to="/dashboard" className="btn btn-link mb-3">&larr; Back to Dashboard</Link>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h6 className="text-muted">Account #{account.accountNumber}</h6>
          <h2 className="text-primary">${Number(account.balance).toFixed(2)}</h2>
          <Link className="btn btn-outline-secondary btn-sm" to={`/account/${id}/transactions`}>
            View Transaction History
          </Link>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3">
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5>Deposit</h5>
              <form onSubmit={onDeposit}>
                <input type="number" step="0.01" min="0.01" className="form-control mb-2"
                  placeholder="Amount" value={depositAmt}
                  onChange={(e) => setDepositAmt(e.target.value)} required />
                <button className="btn btn-success w-100">Deposit</button>
              </form>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5>Withdraw</h5>
              <form onSubmit={onWithdraw}>
                <input type="number" step="0.01" min="0.01" className="form-control mb-2"
                  placeholder="Amount" value={withdrawAmt}
                  onChange={(e) => setWithdrawAmt(e.target.value)} required />
                <button className="btn btn-warning w-100">Withdraw</button>
              </form>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card h-100">
            <div className="card-body">
              <h5>Transfer</h5>
              <form onSubmit={onTransfer}>
                <input type="number" className="form-control mb-2"
                  placeholder="To Account ID" value={transferTo}
                  onChange={(e) => setTransferTo(e.target.value)} required />
                <input type="number" step="0.01" min="0.01" className="form-control mb-2"
                  placeholder="Amount" value={transferAmt}
                  onChange={(e) => setTransferAmt(e.target.value)} required />
                <button className="btn btn-primary w-100">Transfer</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountDetails;

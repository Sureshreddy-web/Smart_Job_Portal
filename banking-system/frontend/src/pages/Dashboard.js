import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/accounts');
      setAccounts(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createAccount = async () => {
    setError(''); setMessage('');
    try {
      await api.post('/accounts');
      setMessage('Account created successfully');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account');
    }
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Accounts</h2>
        <button className="btn btn-primary" onClick={createAccount}>+ New Account</button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : accounts.length === 0 ? (
        <div className="alert alert-info">You don't have any accounts yet. Click "New Account" to create one.</div>
      ) : (
        <div className="row g-3">
          {accounts.map((a) => (
            <div className="col-md-6 col-lg-4" key={a.accountId}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h6 className="text-muted">Account #{a.accountNumber}</h6>
                  <h3 className="text-primary">${Number(a.balance).toFixed(2)}</h3>
                  <Link className="btn btn-outline-primary btn-sm mt-2" to={`/account/${a.accountId}`}>
                    Manage
                  </Link>
                  <Link className="btn btn-outline-secondary btn-sm mt-2 ms-2" to={`/account/${a.accountId}/transactions`}>
                    History
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;

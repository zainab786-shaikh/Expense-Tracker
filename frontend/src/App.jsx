import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import BudgetPlanner from './components/BudgetPlanner';
import ReceiptScanner from './components/ReceiptScanner';
import AgentChat from './components/AgentChat';
import { LayoutDashboard, Wallet, Receipt, Sliders, LogOut, Sparkles } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(false);

  // Validate session on mount
  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token]);

  // Fetch transactions and budgets whenever user or token is valid
  useEffect(() => {
    if (token && user) {
      fetchData();
    }
  }, [token, user]);

  const fetchUser = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Session expired');
      const data = await res.json();
      setUser(data.user);
    } catch (err) {
      handleLogout();
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [transRes, budgetsRes] = await Promise.all([
        fetch('http://localhost:5000/api/transactions', { headers }),
        fetch('http://localhost:5000/api/budgets', { headers })
      ]);

      if (transRes.ok) {
        const transData = await transRes.json();
        setTransactions(transData);
      }

      if (budgetsRes.ok) {
        const budgetsData = await budgetsRes.json();
        setBudgets(budgetsData);
      }
    } catch (err) {
      console.error('Failed to fetch user data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setTransactions([]);
    setBudgets([]);
  };

  const handleAddTransaction = async (newT) => {
    try {
      const res = await fetch('http://localhost:5000/api/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newT)
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTransaction = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetBudget = async (category, limit) => {
    try {
      const res = await fetch('http://localhost:5000/api/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ category, limit })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!token || !user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-logo">
          <Sparkles size={24} style={{ color: 'var(--color-primary)' }} />
          <span>Fincraft AI</span>
        </div>
        
        <div className="nav-links">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', font: 'inherit' }}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`nav-link ${activeTab === 'transactions' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', font: 'inherit' }}
          >
            <Wallet size={18} /> Expenses
          </button>
          <button
            onClick={() => setActiveTab('budgets')}
            className={`nav-link ${activeTab === 'budgets' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', font: 'inherit' }}
          >
            <Sliders size={18} /> Budgeting
          </button>
          <button
            onClick={() => setActiveTab('receipts')}
            className={`nav-link ${activeTab === 'receipts' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', font: 'inherit' }}
          >
            <Receipt size={18} /> OCR Scanner
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ fontSize: '0.9rem', textAlign: 'right' }}>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name || 'User Space'}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="btn-secondary"
            style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
          >
            <LogOut size={16} /> Exit
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '2rem' }}>
        {loading && (
          <div style={{
            position: 'fixed',
            top: '4.5rem',
            left: 0,
            right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary), var(--color-primary))',
            backgroundSize: '200% 100%',
            animation: 'loading-bar 1.5s infinite linear',
            zIndex: 99
          }} />
        )}

        {activeTab === 'dashboard' && <Dashboard transactions={transactions} budgets={budgets} />}
        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}
        {activeTab === 'budgets' && (
          <BudgetPlanner
            budgets={budgets}
            onSetBudget={handleSetBudget}
          />
        )}
        {activeTab === 'receipts' && (
          <ReceiptScanner
            onAddTransaction={handleAddTransaction}
          />
        )}
      </main>

      {/* Floating Agent Chat Widget */}
      <AgentChat onAgentAction={fetchData} />

      {/* Global CSS styles for animated load bar */}
      <style>{`
        @keyframes loading-bar {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

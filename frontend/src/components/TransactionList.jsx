import React, { useState } from 'react';
import { Plus, Trash2, Calendar, Search, Filter, Tag, DollarSign, Edit3 } from 'lucide-react';

export default function TransactionList({ transactions, onAddTransaction, onDeleteTransaction }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food/Dining');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [merchant, setMerchant] = useState('');
  
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const categories = [
    'Food/Dining',
    'Shopping',
    'Transport',
    'Utilities',
    'Entertainment',
    'Housing',
    'Miscellaneous'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !description || !date) return;

    onAddTransaction({
      description,
      amount: parseFloat(amount),
      category,
      date: new Date(date).toISOString(),
      merchant: merchant || null
    });

    setDescription('');
    setAmount('');
    setMerchant('');
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase()) || 
                          (t.merchant && t.merchant.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = filterCategory === 'All' || t.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
      {/* Add Transaction Section */}
      <div className="glass-card" style={{ height: 'fit-content' }}>
        <h3 style={{ marginBottom: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={20} style={{ color: 'var(--color-primary)' }} />
          Add Transaction
        </h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Description</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Weekly Groceries"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Amount ($)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ appearance: 'none', background: 'rgba(0,0,0,0.3) url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23f3f4f6\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E") no-repeat right 0.75rem center/1rem' }}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} style={{ background: '#161826' }}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Merchant (Optional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Walmart"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
            Save Transaction
          </button>
        </form>
      </div>

      {/* Transaction List / Filter Section */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ fontWeight: 600 }}>History</h3>
          
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', width: '180px' }}>
              <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <Search size={16} />
              </span>
              <input
                type="text"
                className="form-input"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '2.2rem', paddingVertical: '0.5rem', fontSize: '0.85rem' }}
              />
            </div>

            {/* Filter Dropdown */}
            <div style={{ position: 'relative', width: '130px' }}>
              <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                <Filter size={16} />
              </span>
              <select
                className="form-input"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{
                  paddingLeft: '2.2rem',
                  fontSize: '0.85rem',
                  appearance: 'none',
                  background: 'rgba(0,0,0,0.3) url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23f3f4f6\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E") no-repeat right 0.5rem center/0.8rem'
                }}
              >
                <option value="All" style={{ background: '#161826' }}>All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat} style={{ background: '#161826' }}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="table-container" style={{ maxHeight: '450px' }}>
          {filteredTransactions.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Merchant</th>
                  <th>Amount</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                    <td style={{ fontWeight: 500 }}>{t.description}</td>
                    <td>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.75rem',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '9999px',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid var(--border-card)',
                        color: 'var(--text-secondary)'
                      }}>
                        <Tag size={12} /> {t.category}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {t.merchant || '—'}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-danger)' }}>
                      -${t.amount.toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => onDeleteTransaction(t.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          transition: 'color 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.color = 'var(--color-danger)'}
                        onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No transactions matching selection
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

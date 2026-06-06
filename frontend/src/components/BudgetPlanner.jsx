import React, { useState } from 'react';
import { Target, Info, ShieldAlert, Award } from 'lucide-react';

export default function BudgetPlanner({ budgets, onSetBudget }) {
  const [category, setCategory] = useState('Food/Dining');
  const [limit, setLimit] = useState('');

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
    if (!limit || parseFloat(limit) <= 0) return;
    onSetBudget(category, parseFloat(limit));
    setLimit('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem' }}>
      {/* Set Budget Form */}
      <div className="glass-card" style={{ height: 'fit-content' }}>
        <h3 style={{ marginBottom: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Target size={20} style={{ color: 'var(--color-primary)' }} />
          Define Category Budget
        </h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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

          <div>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Monthly Limit ($)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 500"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>
            Set Limit
          </button>
        </form>
      </div>

      {/* Budget Overview */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Category Limits</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            These limits are integrated with the AI Agent. The agent automatically alerts you if an expense violates these settings.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {budgets.length > 0 ? (
            budgets.map((b) => (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--border-radius-md)'
                }}
              >
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>{b.category}</h4>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Monthly Budget Limit</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--color-secondary)' }}>
                    ${b.limit.toFixed(2)}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>USD / Month</span>
                </div>
              </div>
            ))
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '3rem 0', color: 'var(--text-muted)' }}>
              <Info size={28} />
              <span style={{ fontSize: '0.9rem' }}>No category budgets have been set yet.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

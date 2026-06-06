import React from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
} from 'chart.js';
import { DollarSign, TrendingUp, CreditCard, ShieldAlert } from 'lucide-react';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Dashboard({ transactions, budgets }) {
  // 1. Calculate stats
  const totalExpenses = transactions.reduce((acc, t) => acc + t.amount, 0);
  const totalBudgetLimit = budgets.reduce((acc, b) => acc + b.limit, 0);

  // Group transactions by category for Doughnut Chart
  const categoriesMap = {};
  transactions.forEach((t) => {
    categoriesMap[t.category] = (categoriesMap[t.category] || 0) + t.amount;
  });

  const doughnutData = {
    labels: Object.keys(categoriesMap),
    datasets: [
      {
        label: 'Spent ($)',
        data: Object.values(categoriesMap),
        backgroundColor: [
          '#8b5cf6', // violet
          '#06b6d4', // cyan
          '#10b981', // emerald
          '#f59e0b', // amber
          '#ef4444', // rose
          '#ec4899', // pink
          '#3b82f6'  // blue
        ],
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)'
      }
    ]
  };

  // Group transactions by date/month for Bar Chart (last 7 days or months)
  // Let's group by last 7 days of spending
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split('T')[0];
  }).reverse();

  const spendingByDay = last7Days.map(date => {
    return transactions
      .filter(t => t.date.split('T')[0] === date)
      .reduce((sum, t) => sum + t.amount, 0);
  });

  const barData = {
    labels: last7Days.map(d => {
      const parts = d.split('-');
      return `${parts[1]}/${parts[2]}`; // MM/DD
    }),
    datasets: [
      {
        label: 'Daily Spending ($)',
        data: spendingByDay,
        backgroundColor: 'rgba(6, 182, 212, 0.75)',
        borderColor: '#06b6d4',
        borderWidth: 1,
        borderRadius: 4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#f3f4f6',
          font: { family: 'Outfit' }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Outfit' } }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Outfit' } }
      }
    }
  };

  return (
    <div>
      {/* Stats Header */}
      <div className="stats-container">
        <div className="glass-card stat-card balance">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>Total Expense</span>
            <CreditCard size={20} />
          </div>
          <div className="value">${totalExpenses.toFixed(2)}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Accumulated spending</div>
        </div>

        <div className="glass-card stat-card income">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>Total Budget Set</span>
            <TrendingUp size={20} />
          </div>
          <div className="value" style={{ color: 'var(--color-primary)' }}>${totalBudgetLimit.toFixed(2)}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Over all categories</div>
        </div>

        <div className="glass-card stat-card expenses">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>Budget Utilized</span>
            <ShieldAlert size={20} />
          </div>
          <div className="value" style={{ color: totalExpenses > totalBudgetLimit && totalBudgetLimit > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}>
            {totalBudgetLimit > 0 ? `${((totalExpenses / totalBudgetLimit) * 100).toFixed(0)}%` : '0%'}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {totalExpenses > totalBudgetLimit && totalBudgetLimit > 0 ? 'Exceeded Budget Limit' : 'Within budget limits'}
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="glass-card" style={{ height: '350px' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Daily Cash Flow (Last 7 Days)</h3>
          <div style={{ height: '260px', position: 'relative' }}>
            <Bar data={barData} options={chartOptions} />
          </div>
        </div>

        <div className="glass-card" style={{ height: '350px' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Expenses by Category</h3>
          <div style={{ height: '260px', position: 'relative', display: 'flex', justifyContent: 'center' }}>
            {Object.keys(categoriesMap).length > 0 ? (
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: {
                        color: '#f3f4f6',
                        font: { family: 'Outfit', size: 11 }
                      }
                    }
                  }
                }}
              />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>No data to show</div>
            )}
          </div>
        </div>
      </div>

      {/* Budgets Tracker Section */}
      <div className="glass-card">
        <h3 style={{ marginBottom: '1.25rem', fontWeight: 600 }}>Budget Performance Tracker</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {budgets.length > 0 ? budgets.map((b) => {
            const spent = categoriesMap[b.category] || 0;
            const pct = Math.min((spent / b.limit) * 100, 100);
            return (
              <div key={b.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                  <span>{b.category}</span>
                  <span style={{ color: spent > b.limit ? 'var(--color-danger)' : 'var(--text-secondary)' }}>
                    ${spent.toFixed(2)} / ${b.limit.toFixed(2)} ({((spent / b.limit) * 100).toFixed(0)}%)
                  </span>
                </div>
                <div className="progress-container">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${pct}%`,
                      background: spent > b.limit ? 'var(--color-danger)' : 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%)'
                    }}
                  />
                </div>
              </div>
            );
          }) : (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No budgets set yet. Ask the AI Chatbot to set one! (e.g. "set category Food/Dining budget to $300")</div>
          )}
        </div>
      </div>
    </div>
  );
}

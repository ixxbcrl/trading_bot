import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Wallet, TrendingUp, Activity, Clock } from 'lucide-react';
import { Card, StatCard, LoadingPage } from '../components/common';
import { portfolioApi, tradeApi, decisionApi, botApi } from '../services/api';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [todayTrades, setTodayTrades] = useState({ trade_count: 0 });
  const [recentDecisions, setRecentDecisions] = useState([]);
  const [botStatus, setBotStatus] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [portfolioRes, snapshotsRes, todayRes, decisionsRes, botRes] = await Promise.all([
        portfolioApi.get(),
        portfolioApi.getSnapshots(30),
        tradeApi.getToday(),
        decisionApi.getRecent(5),
        botApi.getStatus(),
      ]);

      setPortfolio(portfolioRes.data.portfolio);
      setMetrics(portfolioRes.data.metrics);
      setSnapshots(snapshotsRes.data.snapshots);
      setTodayTrades(todayRes.data);
      setRecentDecisions(decisionsRes.data.decisions);
      setBotStatus(botRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  const chartData = snapshots.map((s) => ({
    date: formatDate(s.date),
    value: s.total_value,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span>
            Last updated: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Value"
          value={formatCurrency(metrics?.total_value || 0)}
          change={metrics?.total_return_pct}
          icon={Wallet}
        />
        <StatCard
          title="Cash Balance"
          value={formatCurrency(metrics?.cash_balance || 0)}
          icon={Wallet}
        />
        <StatCard
          title="Today's P/L"
          value={formatCurrency(metrics?.day_return || 0)}
          change={metrics?.day_return_pct}
          icon={TrendingUp}
        />
        <StatCard
          title="Today's Trades"
          value={todayTrades.trade_count}
          change={`${todayTrades.buy_count || 0} buys, ${todayTrades.sell_count || 0} sells`}
          changeType="neutral"
          icon={Activity}
        />
      </div>

      {/* Chart and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Chart */}
        <Card className="lg:col-span-2" title="Portfolio Value">
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    formatter={(value) => [formatCurrency(value), 'Value']}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No data available yet
              </div>
            )}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card title="Recent Decisions">
          <div className="space-y-3">
            {recentDecisions.length > 0 ? (
              recentDecisions.map((decision) => (
                <div
                  key={decision.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div>
                    <span className="font-medium text-gray-900">
                      {decision.symbol}
                    </span>
                    <span
                      className={`ml-2 badge ${
                        decision.action.includes('BUY')
                          ? 'badge-success'
                          : decision.action.includes('SELL')
                          ? 'badge-danger'
                          : 'badge-info'
                      }`}
                    >
                      {decision.action}
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(decision.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent decisions</p>
            )}
          </div>
          <Link
            to="/decisions"
            className="block text-center text-primary-600 text-sm mt-4 hover:underline"
          >
            View all decisions
          </Link>
        </Card>
      </div>

      {/* Holdings Overview */}
      <Card
        title="Current Holdings"
        action={
          <Link
            to="/portfolio"
            className="text-primary-600 text-sm hover:underline"
          >
            View details
          </Link>
        }
      >
        {metrics?.holdings?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="text-left text-xs font-medium text-gray-500 uppercase">
                  <th className="pb-3">Symbol</th>
                  <th className="pb-3">Shares</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Value</th>
                  <th className="pb-3">P/L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {metrics.holdings.map((holding) => (
                  <tr key={holding.symbol}>
                    <td className="py-3 font-medium">{holding.symbol}</td>
                    <td className="py-3">{holding.quantity}</td>
                    <td className="py-3">{formatCurrency(holding.current_price)}</td>
                    <td className="py-3">{formatCurrency(holding.market_value)}</td>
                    <td
                      className={`py-3 ${
                        holding.unrealized_gain >= 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {formatCurrency(holding.unrealized_gain)} (
                      {holding.unrealized_gain_pct.toFixed(2)}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">No holdings yet</p>
        )}
      </Card>
    </div>
  );
}

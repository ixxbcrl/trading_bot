import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Card, StatCard, LoadingPage } from '../components/common';
import { performanceApi } from '../services/api';
import { TrendingUp, BarChart2, Target, AlertTriangle } from 'lucide-react';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export default function Performance() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [returns, setReturns] = useState(null);
  const [benchmark, setBenchmark] = useState(null);
  const [period, setPeriod] = useState('all');

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    try {
      const [metricsRes, returnsRes, benchmarkRes] = await Promise.all([
        performanceApi.get(),
        performanceApi.getReturns(period),
        performanceApi.getBenchmark('SPY'),
      ]);

      setMetrics(metricsRes.data.performance);
      setReturns(returnsRes.data);
      setBenchmark(benchmarkRes.data);
    } catch (error) {
      console.error('Failed to fetch performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  // Prepare chart data
  const chartData = returns?.dates?.map((date, i) => ({
    date,
    portfolio: returns.cumulative_returns?.[i] || 0,
    benchmark: benchmark?.benchmark_returns?.[i] || 0,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Performance</h1>
        <select
          className="input w-40"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="week">Last Week</option>
          <option value="month">Last Month</option>
          <option value="year">Last Year</option>
          <option value="all">All Time</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Return"
          value={`${metrics?.total_return_pct?.toFixed(2) || 0}%`}
          change={formatCurrency(metrics?.total_return || 0)}
          changeType={metrics?.total_return >= 0 ? 'positive' : 'negative'}
          icon={TrendingUp}
        />
        <StatCard
          title="Sharpe Ratio"
          value={metrics?.sharpe_ratio?.toFixed(2) || 'N/A'}
          icon={BarChart2}
        />
        <StatCard
          title="Win Rate"
          value={`${metrics?.win_rate?.toFixed(1) || 0}%`}
          change={`${metrics?.winning_trades || 0}/${metrics?.total_trades || 0} trades`}
          changeType="neutral"
          icon={Target}
        />
        <StatCard
          title="Max Drawdown"
          value={`${metrics?.max_drawdown_pct?.toFixed(2) || 0}%`}
          change={formatCurrency(metrics?.max_drawdown || 0)}
          changeType="negative"
          icon={AlertTriangle}
        />
      </div>

      {/* Returns Chart */}
      <Card title="Portfolio vs Benchmark (SPY)">
        <div className="h-80">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v) => `${v.toFixed(0)}%`}
                />
                <Tooltip formatter={(value) => `${value.toFixed(2)}%`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="portfolio"
                  name="Portfolio"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="benchmark"
                  name="SPY"
                  stroke="#9ca3af"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              No performance data available
            </div>
          )}
        </div>
      </Card>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Metrics */}
        <Card title="Risk Metrics">
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Sharpe Ratio</span>
              <span className="font-medium">
                {metrics?.sharpe_ratio?.toFixed(3) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Sortino Ratio</span>
              <span className="font-medium">
                {metrics?.sortino_ratio?.toFixed(3) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Max Drawdown</span>
              <span className="font-medium text-red-600">
                {metrics?.max_drawdown_pct?.toFixed(2) || 0}%
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Annualized Return</span>
              <span className="font-medium">
                {metrics?.annualized_return?.toFixed(2) || 'N/A'}%
              </span>
            </div>
          </div>
        </Card>

        {/* Trade Statistics */}
        <Card title="Trade Statistics">
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Total Trades</span>
              <span className="font-medium">{metrics?.total_trades || 0}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Winning Trades</span>
              <span className="font-medium text-green-600">
                {metrics?.winning_trades || 0}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Losing Trades</span>
              <span className="font-medium text-red-600">
                {metrics?.losing_trades || 0}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Profit Factor</span>
              <span className="font-medium">
                {metrics?.profit_factor?.toFixed(2) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Average Win</span>
              <span className="font-medium text-green-600">
                {metrics?.avg_win ? formatCurrency(metrics.avg_win) : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Average Loss</span>
              <span className="font-medium text-red-600">
                {metrics?.avg_loss ? formatCurrency(metrics.avg_loss) : 'N/A'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Alpha */}
      {benchmark?.alpha !== undefined && (
        <Card title="Benchmark Comparison">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <p className="text-gray-600 mb-2">Alpha vs SPY</p>
              <p
                className={`text-4xl font-bold ${
                  benchmark.alpha >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {benchmark.alpha >= 0 ? '+' : ''}
                {benchmark.alpha.toFixed(2)}%
              </p>
              <p className="text-sm text-gray-500 mt-2">
                {benchmark.alpha >= 0
                  ? 'Outperforming the benchmark'
                  : 'Underperforming the benchmark'}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

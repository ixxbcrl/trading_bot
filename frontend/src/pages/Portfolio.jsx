import React, { useState, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';
import { Card, StatCard, LoadingPage, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '../components/common';
import { portfolioApi } from '../services/api';
import { Wallet, TrendingUp, PiggyBank } from 'lucide-react';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export default function Portfolio() {
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [allocation, setAllocation] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [portfolioRes, allocationRes] = await Promise.all([
        portfolioApi.get(),
        portfolioApi.getAllocation(),
      ]);

      setPortfolio(portfolioRes.data.portfolio);
      setMetrics(portfolioRes.data.metrics);
      setAllocation(allocationRes.data.allocation);
    } catch (error) {
      console.error('Failed to fetch portfolio data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  const pieData = Object.entries(allocation).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2)),
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Total Value"
          value={formatCurrency(metrics?.total_value || 0)}
          change={metrics?.total_return_pct}
          icon={Wallet}
        />
        <StatCard
          title="Holdings Value"
          value={formatCurrency(metrics?.holdings_value || 0)}
          icon={TrendingUp}
        />
        <StatCard
          title="Cash Balance"
          value={formatCurrency(metrics?.cash_balance || 0)}
          icon={PiggyBank}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Allocation Chart */}
        <Card title="Asset Allocation">
          <div className="h-80">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No allocation data
              </div>
            )}
          </div>
        </Card>

        {/* Portfolio Info */}
        <Card title="Portfolio Details">
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Portfolio Name</span>
              <span className="font-medium">{portfolio?.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Initial Capital</span>
              <span className="font-medium">
                {formatCurrency(metrics?.initial_capital || 0)}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Total Return</span>
              <span
                className={`font-medium ${
                  metrics?.total_return >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {formatCurrency(metrics?.total_return || 0)} (
                {metrics?.total_return_pct?.toFixed(2)}%)
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">Day's Return</span>
              <span
                className={`font-medium ${
                  metrics?.day_return >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {metrics?.day_return
                  ? `${formatCurrency(metrics.day_return)} (${metrics.day_return_pct?.toFixed(
                      2
                    )}%)`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Created</span>
              <span className="font-medium">
                {new Date(portfolio?.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Holdings Table */}
      <Card title="Holdings">
        {metrics?.holdings?.length > 0 ? (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Symbol</TableHeader>
                <TableHeader>Quantity</TableHeader>
                <TableHeader>Avg Cost</TableHeader>
                <TableHeader>Current Price</TableHeader>
                <TableHeader>Market Value</TableHeader>
                <TableHeader>Cost Basis</TableHeader>
                <TableHeader>Unrealized P/L</TableHeader>
                <TableHeader>Weight</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {metrics.holdings.map((holding) => (
                <TableRow key={holding.symbol}>
                  <TableCell className="font-medium">{holding.symbol}</TableCell>
                  <TableCell>{holding.quantity}</TableCell>
                  <TableCell>{formatCurrency(holding.avg_cost_basis)}</TableCell>
                  <TableCell>{formatCurrency(holding.current_price)}</TableCell>
                  <TableCell>{formatCurrency(holding.market_value)}</TableCell>
                  <TableCell>{formatCurrency(holding.cost_basis_total)}</TableCell>
                  <TableCell
                    className={
                      holding.unrealized_gain >= 0 ? 'text-green-600' : 'text-red-600'
                    }
                  >
                    {formatCurrency(holding.unrealized_gain)} (
                    {holding.unrealized_gain_pct.toFixed(2)}%)
                  </TableCell>
                  <TableCell>{(holding.weight * 100).toFixed(2)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="text-gray-500 text-center py-8">
            No holdings yet. Add symbols to your watchlist and start the bot to begin trading.
          </p>
        )}
      </Card>
    </div>
  );
}

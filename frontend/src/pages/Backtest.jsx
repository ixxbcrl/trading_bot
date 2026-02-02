import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import {
  Play,
  TrendingUp,
  TrendingDown,
  Activity,
  DollarSign,
  BarChart3,
  AlertCircle,
  CheckCircle,
  XCircle,
  Calendar,
  Zap
} from 'lucide-react';
import { Card, StatCard } from '../components/common';
import { backtestApi, watchlistApi } from '../services/api';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatPercent(value) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export default function Backtest() {
  const [strategies, setStrategies] = useState([]);
  const [watchlistSymbols, setWatchlistSymbols] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  // Form state
  const [config, setConfig] = useState({
    strategy_name: 'sma_crossover',
    symbols: ['AAPL'],
    start_date: getDefaultStartDate(),
    end_date: getDefaultEndDate(),
    initial_capital: 10000,
    parameters: {}
  });

  useEffect(() => {
    fetchStrategies();
    fetchWatchlist();
  }, []);

  function getDefaultStartDate() {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 1);
    return date.toISOString().split('T')[0];
  }

  function getDefaultEndDate() {
    const date = new Date();
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  }

  const fetchStrategies = async () => {
    try {
      const response = await backtestApi.getStrategies();
      setStrategies(response.data.strategies || []);
    } catch (error) {
      console.error('Failed to fetch strategies:', error);
    }
  };

  const fetchWatchlist = async () => {
    try {
      const response = await watchlistApi.getSymbols();
      setWatchlistSymbols(response.data.symbols || []);
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
    }
  };

  const handleRunBacktest = async () => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await backtestApi.run(config);
      setResults(response.data.results);
    } catch (error) {
      console.error('Backtest failed:', error);
      setError(error.response?.data?.error || 'Failed to run backtest');
    } finally {
      setLoading(false);
    }
  };

  const handleSymbolToggle = (symbol) => {
    setConfig((prev) => ({
      ...prev,
      symbols: prev.symbols.includes(symbol)
        ? prev.symbols.filter((s) => s !== symbol)
        : [...prev.symbols, symbol]
    }));
  };

  const handleAddSymbol = () => {
    const symbol = prompt('Enter symbol to add:');
    if (symbol && !config.symbols.includes(symbol.toUpperCase())) {
      setConfig((prev) => ({
        ...prev,
        symbols: [...prev.symbols, symbol.toUpperCase()]
      }));
    }
  };

  const chartData = results?.daily_snapshots?.map((s) => ({
    date: formatDate(s.date),
    value: s.total_value,
    cash: s.cash_balance,
    holdings: s.holdings_value
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Backtest Strategy</h1>
          <p className="text-sm text-gray-500 mt-1">
            Test your trading strategies on historical data
          </p>
        </div>
      </div>

      {/* Configuration Section */}
      <Card title="Backtest Configuration">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strategy Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Strategy
            </label>
            <select
              value={config.strategy_name}
              onChange={(e) =>
                setConfig({ ...config, strategy_name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {strategies.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {strategies.find((s) => s.name === config.strategy_name)?.required_periods
                ? `Requires ${strategies.find((s) => s.name === config.strategy_name).required_periods} periods`
                : ''}
            </p>
          </div>

          {/* Initial Capital */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Initial Capital
            </label>
            <input
              type="number"
              value={config.initial_capital}
              onChange={(e) =>
                setConfig({ ...config, initial_capital: parseFloat(e.target.value) })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              min="1000"
              step="1000"
            />
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={config.start_date}
              onChange={(e) => setConfig({ ...config, start_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={config.end_date}
              onChange={(e) => setConfig({ ...config, end_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Symbol Selection */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Symbols
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {config.symbols.map((symbol) => (
              <span
                key={symbol}
                className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm"
              >
                {symbol}
                <button
                  onClick={() => handleSymbolToggle(symbol)}
                  className="hover:text-primary-900"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </span>
            ))}
            <button
              onClick={handleAddSymbol}
              className="px-3 py-1 border border-dashed border-gray-300 text-gray-600 rounded-full text-sm hover:border-primary-500 hover:text-primary-600"
            >
              + Add Symbol
            </button>
          </div>
          {watchlistSymbols.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-gray-500 mb-2">From watchlist:</p>
              <div className="flex flex-wrap gap-2">
                {watchlistSymbols.map((symbol) => (
                  <button
                    key={symbol}
                    onClick={() => handleSymbolToggle(symbol)}
                    className={`px-3 py-1 text-sm rounded-full ${
                      config.symbols.includes(symbol)
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {symbol}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Run Button */}
        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={handleRunBacktest}
            disabled={loading || config.symbols.length === 0}
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Play className="w-5 h-5" />
            {loading ? 'Running Backtest...' : 'Run Backtest'}
          </button>
          {loading && (
            <div className="text-sm text-gray-600">
              This may take 30-60 seconds...
            </div>
          )}
        </div>
      </Card>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium text-red-900">Backtest Failed</p>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Results Section */}
      {results && (
        <div className="space-y-6">
          {/* Success Banner */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-900">Backtest Complete</p>
              <p className="text-sm text-green-700 mt-1">
                Simulated {results.config.symbols.join(', ')} from {formatDate(results.config.start_date)} to{' '}
                {formatDate(results.config.end_date)}
              </p>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Return"
              value={formatCurrency(results.performance.total_return)}
              change={results.performance.total_return_pct}
              icon={TrendingUp}
            />
            <StatCard
              title="Final Value"
              value={formatCurrency(results.performance.final_value)}
              icon={DollarSign}
            />
            <StatCard
              title="Sharpe Ratio"
              value={results.risk_metrics.sharpe_ratio?.toFixed(3) || 'N/A'}
              icon={BarChart3}
              changeType={results.risk_metrics.sharpe_ratio > 1 ? 'positive' : results.risk_metrics.sharpe_ratio < 0 ? 'negative' : 'neutral'}
            />
            <StatCard
              title="Max Drawdown"
              value={`${results.risk_metrics.max_drawdown_pct?.toFixed(2)}%` || 'N/A'}
              icon={TrendingDown}
              changeType="negative"
            />
          </div>

          {/* Portfolio Chart */}
          <Card title="Portfolio Value Over Time">
            <div className="h-80">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                      stroke="#6b7280"
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        formatCurrency(value),
                        name === 'value' ? 'Total Value' : name === 'cash' ? 'Cash' : 'Holdings'
                      ]}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.5rem'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                      name="Total"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No chart data available
                </div>
              )}
            </div>
          </Card>

          {/* Detailed Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Metrics */}
            <Card title="Risk Metrics">
              <div className="space-y-3">
                <MetricRow
                  label="Annualized Return"
                  value={results.performance.annualized_return ? formatPercent(results.performance.annualized_return) : 'N/A'}
                />
                <MetricRow
                  label="Sharpe Ratio"
                  value={results.risk_metrics.sharpe_ratio?.toFixed(3) || 'N/A'}
                  description="Risk-adjusted return"
                />
                <MetricRow
                  label="Sortino Ratio"
                  value={results.risk_metrics.sortino_ratio?.toFixed(3) || 'N/A'}
                  description="Downside risk-adjusted return"
                />
                <MetricRow
                  label="Max Drawdown"
                  value={results.risk_metrics.max_drawdown ? formatCurrency(results.risk_metrics.max_drawdown) : 'N/A'}
                  valueClass="text-red-600"
                />
                <MetricRow
                  label="Max Drawdown %"
                  value={results.risk_metrics.max_drawdown_pct ? `${results.risk_metrics.max_drawdown_pct.toFixed(2)}%` : 'N/A'}
                  valueClass="text-red-600"
                />
              </div>
            </Card>

            {/* Trade Statistics */}
            <Card title="Trade Statistics">
              <div className="space-y-3">
                <MetricRow
                  label="Total Trades"
                  value={results.trade_statistics.total_trades}
                />
                <MetricRow
                  label="Win Rate"
                  value={results.trade_statistics.win_rate ? `${results.trade_statistics.win_rate.toFixed(2)}%` : 'N/A'}
                  valueClass={results.trade_statistics.win_rate > 50 ? 'text-green-600' : 'text-red-600'}
                />
                <MetricRow
                  label="Profit Factor"
                  value={results.trade_statistics.profit_factor?.toFixed(2) || 'N/A'}
                  description="Total wins / Total losses"
                />
                <MetricRow
                  label="Avg Win"
                  value={results.trade_statistics.avg_win ? formatCurrency(results.trade_statistics.avg_win) : 'N/A'}
                  valueClass="text-green-600"
                />
                <MetricRow
                  label="Avg Loss"
                  value={results.trade_statistics.avg_loss ? formatCurrency(results.trade_statistics.avg_loss) : 'N/A'}
                  valueClass="text-red-600"
                />
                <MetricRow
                  label="Best Trade"
                  value={results.trade_statistics.best_trade ? formatCurrency(results.trade_statistics.best_trade) : 'N/A'}
                  valueClass="text-green-600"
                />
                <MetricRow
                  label="Worst Trade"
                  value={results.trade_statistics.worst_trade ? formatCurrency(results.trade_statistics.worst_trade) : 'N/A'}
                  valueClass="text-red-600"
                />
              </div>
            </Card>
          </div>

          {/* Trade History */}
          <Card title="Trade History">
            {results.trades && results.trades.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="text-left text-xs font-medium text-gray-500 uppercase">
                      <th className="pb-3">Date</th>
                      <th className="pb-3">Symbol</th>
                      <th className="pb-3">Side</th>
                      <th className="pb-3">Quantity</th>
                      <th className="pb-3">Price</th>
                      <th className="pb-3">Value</th>
                      <th className="pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {results.trades.slice(0, 50).map((trade, idx) => (
                      <tr key={idx}>
                        <td className="py-3 text-sm">{formatDate(trade.date)}</td>
                        <td className="py-3 font-medium">{trade.symbol}</td>
                        <td className="py-3">
                          <span
                            className={`badge ${
                              trade.side === 'BUY' ? 'badge-success' : 'badge-danger'
                            }`}
                          >
                            {trade.side}
                          </span>
                        </td>
                        <td className="py-3">{trade.quantity}</td>
                        <td className="py-3">{formatCurrency(trade.price)}</td>
                        <td className="py-3">{formatCurrency(trade.value)}</td>
                        <td className="py-3">
                          {trade.rejected ? (
                            <span className="badge badge-warning" title={trade.rejection_reason}>
                              REJECTED
                            </span>
                          ) : (
                            <span className="badge badge-success">EXECUTED</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {results.trades.length > 50 && (
                  <p className="text-sm text-gray-500 mt-4 text-center">
                    Showing first 50 of {results.trades.length} trades
                  </p>
                )}
              </div>
            ) : (
              <p className="text-gray-500">No trades executed during backtest</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function MetricRow({ label, value, description, valueClass = 'text-gray-900' }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {description && (
          <p className="text-xs text-gray-500">{description}</p>
        )}
      </div>
      <p className={`text-sm font-semibold ${valueClass}`}>{value}</p>
    </div>
  );
}

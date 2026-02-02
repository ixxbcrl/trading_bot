import React, { useState, useEffect } from 'react';
import { Card, LoadingPage, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '../components/common';
import { tradeApi } from '../services/api';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export default function TradeHistory() {
  const [loading, setLoading] = useState(true);
  const [trades, setTrades] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, offset: 0, limit: 20 });
  const [filter, setFilter] = useState({ symbol: '', side: '' });
  const [dailyCount, setDailyCount] = useState({ count: 0, max: 5 });

  useEffect(() => {
    fetchData();
  }, [pagination.offset, filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tradesRes, countRes] = await Promise.all([
        tradeApi.getAll({
          limit: pagination.limit,
          offset: pagination.offset,
          symbol: filter.symbol || undefined,
          side: filter.side || undefined,
        }),
        tradeApi.getDailyCount(),
      ]);

      setTrades(tradesRes.data.trades);
      setPagination((prev) => ({
        ...prev,
        total: tradesRes.data.total,
      }));
      setDailyCount(countRes.data);
    } catch (error) {
      console.error('Failed to fetch trades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newOffset) => {
    setPagination((prev) => ({ ...prev, offset: newOffset }));
  };

  if (loading && trades.length === 0) {
    return <LoadingPage />;
  }

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Trade History</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">
            Today's trades: {dailyCount.count}/{dailyCount.max}
          </span>
          <div
            className={`w-2 h-2 rounded-full ${
              dailyCount.limit_reached ? 'bg-red-500' : 'bg-green-500'
            }`}
          />
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="label">Symbol</label>
            <input
              type="text"
              className="input w-32"
              placeholder="AAPL"
              value={filter.symbol}
              onChange={(e) =>
                setFilter((prev) => ({ ...prev, symbol: e.target.value.toUpperCase() }))
              }
            />
          </div>
          <div>
            <label className="label">Side</label>
            <select
              className="input w-32"
              value={filter.side}
              onChange={(e) => setFilter((prev) => ({ ...prev, side: e.target.value }))}
            >
              <option value="">All</option>
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              className="btn btn-secondary"
              onClick={() => {
                setFilter({ symbol: '', side: '' });
                setPagination((prev) => ({ ...prev, offset: 0 }));
              }}
            >
              Clear
            </button>
          </div>
        </div>
      </Card>

      {/* Trades Table */}
      <Card>
        {trades.length > 0 ? (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Date</TableHeader>
                  <TableHeader>Symbol</TableHeader>
                  <TableHeader>Side</TableHeader>
                  <TableHeader>Quantity</TableHeader>
                  <TableHeader>Price</TableHeader>
                  <TableHeader>Total</TableHeader>
                  <TableHeader>Strategy</TableHeader>
                  <TableHeader>Strength</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {trades.map((trade) => (
                  <TableRow key={trade.id}>
                    <TableCell className="text-gray-500">
                      {new Date(trade.executed_at).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-medium">{trade.symbol}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1">
                        {trade.side === 'BUY' ? (
                          <ArrowUpCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <ArrowDownCircle className="w-4 h-4 text-red-600" />
                        )}
                        <span
                          className={
                            trade.side === 'BUY' ? 'text-green-600' : 'text-red-600'
                          }
                        >
                          {trade.side}
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>{trade.quantity}</TableCell>
                    <TableCell>{formatCurrency(trade.price)}</TableCell>
                    <TableCell>{formatCurrency(trade.total_value)}</TableCell>
                    <TableCell>
                      <span className="badge badge-info">{trade.strategy || 'manual'}</span>
                    </TableCell>
                    <TableCell>
                      {trade.signal_strength
                        ? `${(trade.signal_strength * 100).toFixed(0)}%`
                        : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
              <span className="text-sm text-gray-600">
                Showing {pagination.offset + 1} to{' '}
                {Math.min(pagination.offset + pagination.limit, pagination.total)} of{' '}
                {pagination.total} trades
              </span>
              <div className="flex gap-2">
                <button
                  className="btn btn-secondary"
                  disabled={pagination.offset === 0}
                  onClick={() => handlePageChange(pagination.offset - pagination.limit)}
                >
                  Previous
                </button>
                <button
                  className="btn btn-secondary"
                  disabled={currentPage >= totalPages}
                  onClick={() => handlePageChange(pagination.offset + pagination.limit)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="text-gray-500 text-center py-8">No trades yet</p>
        )}
      </Card>
    </div>
  );
}

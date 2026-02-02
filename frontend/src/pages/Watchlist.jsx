import React, { useState, useEffect } from 'react';
import { Card, LoadingPage, Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '../components/common';
import { watchlistApi, marketApi } from '../services/api';
import { Plus, Trash2, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export default function Watchlist() {
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState([]);
  const [newSymbol, setNewSymbol] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const response = await watchlistApi.get();
      setWatchlist(response.data.watchlist);
    } catch (error) {
      console.error('Failed to fetch watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSymbol = async (e) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;

    setAdding(true);
    setError('');

    try {
      // Validate symbol first
      const validateRes = await marketApi.validate(newSymbol.trim());
      if (!validateRes.data.valid) {
        setError('Invalid symbol');
        setAdding(false);
        return;
      }

      await watchlistApi.add(newSymbol.trim().toUpperCase());
      setNewSymbol('');
      fetchWatchlist();
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to add symbol');
    } finally {
      setAdding(false);
    }
  };

  const removeSymbol = async (symbol) => {
    if (!window.confirm(`Remove ${symbol} from watchlist?`)) return;

    try {
      await watchlistApi.remove(symbol);
      fetchWatchlist();
    } catch (error) {
      console.error('Failed to remove symbol:', error);
    }
  };

  const refreshPrices = async () => {
    setLoading(true);
    await fetchWatchlist();
  };

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Watchlist</h1>
        <button
          className="btn btn-secondary flex items-center gap-2"
          onClick={refreshPrices}
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Add Symbol */}
      <Card>
        <form onSubmit={addSymbol} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="label">Add Symbol</label>
            <input
              type="text"
              className="input"
              placeholder="Enter stock symbol (e.g., AAPL)"
              value={newSymbol}
              onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary flex items-center gap-2"
            disabled={adding}
          >
            <Plus className="w-4 h-4" />
            {adding ? 'Adding...' : 'Add'}
          </button>
        </form>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </Card>

      {/* Watchlist Table */}
      <Card>
        {watchlist.length > 0 ? (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Symbol</TableHeader>
                <TableHeader>Price</TableHeader>
                <TableHeader>Change</TableHeader>
                <TableHeader>Change %</TableHeader>
                <TableHeader>Added</TableHeader>
                <TableHeader>Notes</TableHeader>
                <TableHeader></TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {watchlist.map((item) => (
                <TableRow key={item.symbol}>
                  <TableCell className="font-bold">{item.symbol}</TableCell>
                  <TableCell>
                    {item.current_price
                      ? formatCurrency(item.current_price)
                      : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {item.change !== null ? (
                      <span
                        className={`flex items-center gap-1 ${
                          item.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {item.change >= 0 ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                        {formatCurrency(Math.abs(item.change))}
                      </span>
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                  <TableCell>
                    {item.change_percent !== null ? (
                      <span
                        className={
                          item.change_percent >= 0
                            ? 'text-green-600'
                            : 'text-red-600'
                        }
                      >
                        {item.change_percent >= 0 ? '+' : ''}
                        {item.change_percent.toFixed(2)}%
                      </span>
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {new Date(item.added_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {item.notes || '-'}
                  </TableCell>
                  <TableCell>
                    <button
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      onClick={() => removeSymbol(item.symbol)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">Your watchlist is empty</p>
            <p className="text-sm text-gray-400">
              Add symbols above to start tracking stocks
            </p>
          </div>
        )}
      </Card>

      {/* Quick Add Popular Stocks */}
      <Card title="Quick Add Popular Stocks">
        <div className="flex flex-wrap gap-2">
          {['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'JPM', 'V', 'JNJ'].map(
            (symbol) => (
              <button
                key={symbol}
                className="btn btn-secondary text-sm"
                disabled={watchlist.some((w) => w.symbol === symbol)}
                onClick={async () => {
                  try {
                    await watchlistApi.add(symbol);
                    fetchWatchlist();
                  } catch (error) {
                    console.error('Failed to add:', error);
                  }
                }}
              >
                {watchlist.some((w) => w.symbol === symbol) ? `${symbol}` : `+ ${symbol}`}
              </button>
            )
          )}
        </div>
      </Card>
    </div>
  );
}

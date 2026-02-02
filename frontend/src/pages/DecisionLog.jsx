import React, { useState, useEffect } from 'react';
import { Card, LoadingPage } from '../components/common';
import { decisionApi } from '../services/api';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function DecisionLog() {
  const [loading, setLoading] = useState(true);
  const [decisions, setDecisions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, offset: 0, limit: 20 });
  const [filter, setFilter] = useState({ symbol: '', action: '' });
  const [expandedId, setExpandedId] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchData();
  }, [pagination.offset, filter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [decisionsRes, statsRes] = await Promise.all([
        decisionApi.getAll({
          limit: pagination.limit,
          offset: pagination.offset,
          symbol: filter.symbol || undefined,
          action: filter.action || undefined,
        }),
        decisionApi.getStats(),
      ]);

      setDecisions(decisionsRes.data.decisions);
      setPagination((prev) => ({
        ...prev,
        total: decisionsRes.data.total,
      }));
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch decisions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionBadgeClass = (action) => {
    if (action.includes('BUY')) return 'badge-success';
    if (action.includes('SELL')) return 'badge-danger';
    if (action.includes('HOLD')) return 'badge-warning';
    return 'badge-info';
  };

  if (loading && decisions.length === 0) {
    return <LoadingPage />;
  }

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Decision Log</h1>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <p className="text-sm text-gray-500">Total Decisions</p>
            <p className="text-2xl font-bold">{stats.total}</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-500">Today</p>
            <p className="text-2xl font-bold">{stats.today}</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-500">This Week</p>
            <p className="text-2xl font-bold">{stats.this_week}</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-500">Buy/Sell/Hold</p>
            <p className="text-2xl font-bold">
              {stats.by_action?.buy || 0}/{stats.by_action?.sell || 0}/{stats.by_action?.hold || 0}
            </p>
          </Card>
        </div>
      )}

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
            <label className="label">Action</label>
            <select
              className="input w-32"
              value={filter.action}
              onChange={(e) => setFilter((prev) => ({ ...prev, action: e.target.value }))}
            >
              <option value="">All</option>
              <option value="BUY">Buy</option>
              <option value="SELL">Sell</option>
              <option value="HOLD">Hold</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              className="btn btn-secondary"
              onClick={() => {
                setFilter({ symbol: '', action: '' });
                setPagination((prev) => ({ ...prev, offset: 0 }));
              }}
            >
              Clear
            </button>
          </div>
        </div>
      </Card>

      {/* Decision List */}
      <div className="space-y-4">
        {decisions.length > 0 ? (
          decisions.map((decision) => (
            <Card key={decision.id}>
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() =>
                  setExpandedId(expandedId === decision.id ? null : decision.id)
                }
              >
                <div className="flex items-center gap-4">
                  <span className="font-bold text-lg">{decision.symbol}</span>
                  <span className={`badge ${getActionBadgeClass(decision.action)}`}>
                    {decision.action}
                  </span>
                  <span className="text-sm text-gray-500">
                    {new Date(decision.timestamp).toLocaleString()}
                  </span>
                </div>
                {expandedId === decision.id ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>

              {expandedId === decision.id && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="font-medium text-gray-700 mb-2">Reasoning</h4>
                  <pre className="bg-gray-50 p-4 rounded-lg text-sm whitespace-pre-wrap overflow-x-auto">
                    {decision.reasoning}
                  </pre>

                  {decision.strategy_signals && (
                    <div className="mt-4">
                      <h4 className="font-medium text-gray-700 mb-2">Strategy Signals</h4>
                      <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-x-auto">
                        {JSON.stringify(decision.strategy_signals, null, 2)}
                      </pre>
                    </div>
                  )}

                  {decision.outcome && (
                    <div className="mt-4">
                      <h4 className="font-medium text-gray-700 mb-2">Outcome</h4>
                      <p className="text-sm">{decision.outcome}</p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))
        ) : (
          <Card>
            <p className="text-gray-500 text-center py-8">No decision logs yet</p>
          </Card>
        )}
      </div>

      {/* Pagination */}
      {decisions.length > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              className="btn btn-secondary"
              disabled={pagination.offset === 0}
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  offset: prev.offset - prev.limit,
                }))
              }
            >
              Previous
            </button>
            <button
              className="btn btn-secondary"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  offset: prev.offset + prev.limit,
                }))
              }
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

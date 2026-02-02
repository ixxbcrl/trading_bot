import React, { useState, useEffect } from 'react';
import { Card, LoadingPage } from '../components/common';
import { portfolioApi, botApi } from '../services/api';
import { Save, RefreshCw, Play, Square, AlertTriangle } from 'lucide-react';

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [portfolio, setPortfolio] = useState(null);
  const [simulations, setSimulations] = useState([]);
  const [botStatus, setBotStatus] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    initial_capital: 10000,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [portfolioRes, simulationsRes, botRes] = await Promise.all([
        portfolioApi.get(),
        portfolioApi.getSimulations(),
        botApi.getStatus(),
      ]);

      setPortfolio(portfolioRes.data.portfolio);
      setSimulations(simulationsRes.data.simulations);
      setBotStatus(botRes.data);

      if (portfolioRes.data.portfolio) {
        setFormData({
          name: portfolioRes.data.portfolio.name,
          initial_capital: portfolioRes.data.portfolio.initial_capital,
        });
      }
    } catch (error) {
      console.error('Failed to fetch settings data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await portfolioApi.update({ name: formData.name });
      setMessage('Settings saved successfully');
      fetchData();
    } catch (error) {
      setMessage('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        'Are you sure you want to reset the portfolio? This will delete all trades, holdings, and decision logs.'
      )
    ) {
      return;
    }

    try {
      await portfolioApi.reset();
      setMessage('Portfolio reset successfully');
      fetchData();
    } catch (error) {
      setMessage('Failed to reset portfolio');
    }
  };

  const handleCreateNew = async () => {
    const name = window.prompt('Enter portfolio name:', 'New Portfolio');
    if (!name) return;

    const capital = window.prompt('Enter initial capital:', '10000');
    if (!capital) return;

    try {
      await portfolioApi.create({
        name,
        initial_capital: parseFloat(capital),
      });
      setMessage('New portfolio created');
      fetchData();
    } catch (error) {
      setMessage('Failed to create portfolio');
    }
  };

  const toggleBot = async () => {
    try {
      if (botStatus.is_running) {
        await botApi.stop();
      } else {
        await botApi.start();
      }
      fetchData();
    } catch (error) {
      setMessage('Failed to toggle bot');
    }
  };

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.includes('Failed')
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {message}
        </div>
      )}

      {/* Bot Control */}
      <Card title="Bot Control">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 mb-2">
              Status:{' '}
              <span
                className={`font-medium ${
                  botStatus.is_running ? 'text-green-600' : 'text-gray-600'
                }`}
              >
                {botStatus.is_running ? 'Running' : 'Stopped'}
              </span>
            </p>
            {botStatus.last_cycle_at && (
              <p className="text-sm text-gray-500">
                Last cycle: {new Date(botStatus.last_cycle_at).toLocaleString()}
              </p>
            )}
          </div>
          <button
            className={`btn ${
              botStatus.is_running ? 'btn-danger' : 'btn-success'
            } flex items-center gap-2`}
            onClick={toggleBot}
          >
            {botStatus.is_running ? (
              <>
                <Square className="w-4 h-4" /> Stop Bot
              </>
            ) : (
              <>
                <Play className="w-4 h-4" /> Start Bot
              </>
            )}
          </button>
        </div>
      </Card>

      {/* Portfolio Settings */}
      <Card title="Portfolio Settings">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Portfolio Name</label>
            <input
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>

          <div>
            <label className="label">Initial Capital</label>
            <input
              type="text"
              className="input bg-gray-100"
              value={formatCurrency(formData.initial_capital)}
              disabled
            />
            <p className="text-sm text-gray-500 mt-1">
              Initial capital cannot be changed. Create a new portfolio to use
              different capital.
            </p>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="btn btn-primary flex items-center gap-2"
              disabled={saving}
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCreateNew}
            >
              Create New Portfolio
            </button>
          </div>
        </form>
      </Card>

      {/* Reset Portfolio */}
      <Card title="Danger Zone">
        <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
          <div>
            <h4 className="font-medium text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Reset Portfolio
            </h4>
            <p className="text-sm text-red-600">
              This will delete all trades, holdings, and decision logs. This
              action cannot be undone.
            </p>
          </div>
          <button
            className="btn btn-danger flex items-center gap-2"
            onClick={handleReset}
          >
            <RefreshCw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </Card>

      {/* Simulation History */}
      <Card title="Simulation History">
        {simulations.length > 0 ? (
          <div className="space-y-3">
            {simulations.map((sim) => (
              <div
                key={sim.id}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              >
                <div>
                  <p className="font-medium">
                    {new Date(sim.started_at).toLocaleDateString()}
                    {sim.ended_at &&
                      ` - ${new Date(sim.ended_at).toLocaleDateString()}`}
                  </p>
                  <p className="text-sm text-gray-500">
                    Initial: {formatCurrency(sim.initial_capital)}
                    {sim.final_value && (
                      <> | Final: {formatCurrency(sim.final_value)}</>
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`badge ${
                      sim.status === 'running'
                        ? 'badge-success'
                        : sim.status === 'stopped'
                        ? 'badge-warning'
                        : 'badge-info'
                    }`}
                  >
                    {sim.status}
                  </span>
                  {sim.total_return !== null && (
                    <p
                      className={`text-sm mt-1 ${
                        sim.total_return >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {sim.total_return >= 0 ? '+' : ''}
                      {sim.total_return?.toFixed(2)}%
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">
            No simulation runs yet. Start the bot to begin your first simulation.
          </p>
        )}
      </Card>

      {/* Market Status */}
      <Card title="Market Status">
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Market Status</span>
            <span
              className={`font-medium ${
                botStatus.market_status?.is_open
                  ? 'text-green-600'
                  : 'text-red-600'
              }`}
            >
              {botStatus.market_status?.is_open ? 'Open' : 'Closed'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Current Time (ET)</span>
            <span className="font-medium">
              {botStatus.market_status?.current_time_et || 'N/A'}
            </span>
          </div>
          {botStatus.market_status?.next_open && (
            <div className="flex justify-between">
              <span className="text-gray-600">Next Open</span>
              <span className="font-medium">
                {botStatus.market_status.next_open}
              </span>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Card, LoadingPage } from '../components/common';
import { strategyApi } from '../services/api';
import { Settings, Play, Pause, RefreshCw } from 'lucide-react';

export default function Strategy() {
  const [loading, setLoading] = useState(true);
  const [strategies, setStrategies] = useState([]);
  const [signals, setSignals] = useState({});
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState(null);

  useEffect(() => {
    fetchStrategies();
  }, []);

  const fetchStrategies = async () => {
    try {
      const response = await strategyApi.getAll();
      setStrategies(response.data.strategies);
    } catch (error) {
      console.error('Failed to fetch strategies:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStrategy = async (name, currentEnabled) => {
    try {
      if (currentEnabled) {
        await strategyApi.disable(name);
      } else {
        await strategyApi.enable(name);
      }
      fetchStrategies();
    } catch (error) {
      console.error('Failed to toggle strategy:', error);
    }
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const response = await strategyApi.analyzeAll('ensemble');
      setSignals(response.data.signals);
    } catch (error) {
      console.error('Failed to run analysis:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const runCycle = async () => {
    try {
      await strategyApi.runCycle();
      alert('Strategy cycle completed');
    } catch (error) {
      console.error('Failed to run cycle:', error);
      alert('Failed to run strategy cycle');
    }
  };

  const getSignalBadge = (signal) => {
    if (!signal) return null;
    const type = signal.signal_type;
    const badges = {
      STRONG_BUY: 'badge-success',
      BUY: 'badge-success',
      HOLD: 'badge-warning',
      SELL: 'badge-danger',
      STRONG_SELL: 'badge-danger',
    };
    return (
      <span className={`badge ${badges[type] || 'badge-info'}`}>{type}</span>
    );
  };

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Strategy Configuration</h1>
        <div className="flex gap-2">
          <button
            className="btn btn-secondary flex items-center gap-2"
            onClick={runAnalysis}
            disabled={analyzing}
          >
            <RefreshCw className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
            Analyze Watchlist
          </button>
          <button
            className="btn btn-primary flex items-center gap-2"
            onClick={runCycle}
          >
            <Play className="w-4 h-4" />
            Run Cycle
          </button>
        </div>
      </div>

      {/* Strategies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {strategies.map((strategy) => (
          <Card key={strategy.name}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    strategy.is_enabled ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                />
                <h3 className="text-lg font-semibold capitalize">
                  {strategy.name.replace('_', ' ')}
                </h3>
              </div>
              <button
                className={`btn ${
                  strategy.is_enabled ? 'btn-danger' : 'btn-success'
                }`}
                onClick={() => toggleStrategy(strategy.name, strategy.is_enabled)}
              >
                {strategy.is_enabled ? (
                  <>
                    <Pause className="w-4 h-4 mr-1" /> Disable
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-1" /> Enable
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Weight</span>
                <span className="font-medium">{strategy.weight}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Required Periods</span>
                <span className="font-medium">{strategy.required_periods}</span>
              </div>

              {strategy.parameters && Object.keys(strategy.parameters).length > 0 && (
                <div className="pt-3 border-t border-gray-100">
                  <p className="text-gray-600 mb-2">Parameters:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(strategy.parameters).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-gray-500 text-xs">{key}:</span>
                        <span className="font-medium text-xs">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                className="w-full btn btn-secondary mt-4 flex items-center justify-center gap-2"
                onClick={() =>
                  setSelectedStrategy(
                    selectedStrategy === strategy.name ? null : strategy.name
                  )
                }
              >
                <Settings className="w-4 h-4" />
                Configure
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Analysis Results */}
      {Object.keys(signals).length > 0 && (
        <Card title="Analysis Results">
          <div className="space-y-3">
            {Object.entries(signals).map(([symbol, signal]) => (
              <div
                key={symbol}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center gap-4">
                  <span className="font-bold">{symbol}</span>
                  {getSignalBadge(signal)}
                </div>
                {signal && (
                  <div className="text-sm text-gray-500">
                    Strength: {(signal.strength * 100).toFixed(0)}%
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Strategy Description */}
      <Card title="Strategy Descriptions">
        <div className="space-y-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">SMA Crossover</h4>
            <p className="text-sm text-gray-600">
              Generates buy signals when the short-term SMA crosses above the long-term SMA,
              and sell signals when it crosses below. Classic trend-following strategy.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">RSI (Relative Strength Index)</h4>
            <p className="text-sm text-gray-600">
              Identifies overbought/oversold conditions. Generates buy signals when RSI is
              below 30 (oversold) and sell signals when above 70 (overbought).
            </p>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">MACD</h4>
            <p className="text-sm text-gray-600">
              Detects changes in momentum by comparing short and long-term EMAs.
              Generates signals based on MACD line crossing the signal line.
            </p>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Ensemble</h4>
            <p className="text-sm text-gray-600">
              Combines all strategies using weighted voting. Produces stronger signals
              when multiple strategies agree.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

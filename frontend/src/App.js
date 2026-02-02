import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  History,
  FileText,
  BarChart3,
  Settings,
  Eye,
  Zap,
  Menu,
  X,
  Play,
  Pause,
  FlaskConical
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import TradeHistory from './pages/TradeHistory';
import DecisionLog from './pages/DecisionLog';
import Performance from './pages/Performance';
import Strategy from './pages/Strategy';
import Watchlist from './pages/Watchlist';
import SettingsPage from './pages/Settings';
import Backtest from './pages/Backtest';

import socketService from './services/socket';
import { botApi } from './services/api';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/portfolio', icon: Wallet, label: 'Portfolio' },
  { path: '/trades', icon: History, label: 'Trades' },
  { path: '/decisions', icon: FileText, label: 'Decisions' },
  { path: '/performance', icon: BarChart3, label: 'Performance' },
  { path: '/strategy', icon: Zap, label: 'Strategy' },
  { path: '/backtest', icon: FlaskConical, label: 'Backtest' },
  { path: '/watchlist', icon: Eye, label: 'Watchlist' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-30 transform transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-primary-700">Trading Bot</h1>
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

function Header({ setIsOpen, botStatus, onToggleBot }) {
  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <button
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setIsOpen(true)}
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 ml-auto">
          {/* Bot Status */}
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                botStatus.is_running ? 'bg-green-500' : 'bg-gray-400'
              }`}
            />
            <span className="text-sm text-gray-600">
              {botStatus.is_running ? 'Bot Running' : 'Bot Stopped'}
            </span>
            <button
              onClick={onToggleBot}
              className={`p-2 rounded-lg ${
                botStatus.is_running
                  ? 'bg-red-100 text-red-600 hover:bg-red-200'
                  : 'bg-green-100 text-green-600 hover:bg-green-200'
              }`}
            >
              {botStatus.is_running ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Market Status */}
          <div className="hidden sm:flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                botStatus.market_status?.is_open ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-sm text-gray-600">
              {botStatus.market_status?.is_open ? 'Market Open' : 'Market Closed'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [botStatus, setBotStatus] = useState({
    is_running: false,
    market_status: { is_open: false },
  });

  useEffect(() => {
    // Connect to WebSocket
    socketService.connect();

    // Fetch initial bot status
    fetchBotStatus();

    // Listen for bot status updates
    const unsubscribe = socketService.on('bot_status', (data) => {
      setBotStatus((prev) => ({ ...prev, ...data }));
    });

    // Poll bot status every 30 seconds
    const interval = setInterval(fetchBotStatus, 30000);

    return () => {
      unsubscribe();
      clearInterval(interval);
      socketService.disconnect();
    };
  }, []);

  const fetchBotStatus = async () => {
    try {
      const response = await botApi.getStatus();
      setBotStatus(response.data);
    } catch (error) {
      console.error('Failed to fetch bot status:', error);
    }
  };

  const handleToggleBot = async () => {
    try {
      if (botStatus.is_running) {
        await botApi.stop();
      } else {
        await botApi.start();
      }
      fetchBotStatus();
    } catch (error) {
      console.error('Failed to toggle bot:', error);
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

        <div className="lg:ml-64">
          <Header
            setIsOpen={setSidebarOpen}
            botStatus={botStatus}
            onToggleBot={handleToggleBot}
          />

          <main className="p-4 md:p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/trades" element={<TradeHistory />} />
              <Route path="/decisions" element={<DecisionLog />} />
              <Route path="/performance" element={<Performance />} />
              <Route path="/strategy" element={<Strategy />} />
              <Route path="/backtest" element={<Backtest />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;

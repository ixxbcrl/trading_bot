import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Portfolio API
export const portfolioApi = {
  get: () => api.get('/portfolio'),
  getById: (id) => api.get(`/portfolio/${id}`),
  create: (data) => api.post('/portfolio', data),
  update: (data) => api.put('/portfolio/config', data),
  reset: () => api.post('/portfolio/reset'),
  getHoldings: () => api.get('/portfolio/holdings'),
  getAllocation: () => api.get('/portfolio/allocation'),
  getSnapshots: (limit = 365) => api.get(`/portfolio/snapshots?limit=${limit}`),
  getSimulations: () => api.get('/portfolio/simulations'),
  startSimulation: () => api.post('/portfolio/simulation/start'),
  stopSimulation: () => api.post('/portfolio/simulation/stop'),
};

// Trade API
export const tradeApi = {
  getAll: (params = {}) => api.get('/trades', { params }),
  getById: (id) => api.get(`/trades/${id}`),
  create: (data) => api.post('/trades', data),
  getToday: () => api.get('/trades/today'),
  getSummary: () => api.get('/trades/summary'),
  getBySymbol: (symbol) => api.get(`/trades/symbol/${symbol}`),
  getDailyCount: () => api.get('/trades/daily-count'),
};

// Decision Log API
export const decisionApi = {
  getAll: (params = {}) => api.get('/decisions', { params }),
  getById: (id) => api.get(`/decisions/${id}`),
  getRecent: (limit = 20) => api.get(`/decisions/recent?limit=${limit}`),
  getBySymbol: (symbol) => api.get(`/decisions/symbol/${symbol}`),
  getStats: () => api.get('/decisions/stats'),
};

// Market Data API
export const marketApi = {
  getStatus: () => api.get('/market/status'),
  getQuote: (symbol) => api.get(`/market/quote/${symbol}`),
  getQuotes: (symbols) => api.get(`/market/quotes?symbols=${symbols.join(',')}`),
  getHistory: (symbol, period = '3mo') => api.get(`/market/history/${symbol}?period=${period}`),
  getInfo: (symbol) => api.get(`/market/info/${symbol}`),
  validate: (symbol) => api.get(`/market/validate/${symbol}`),
  analyze: (symbol) => api.get(`/market/analyze/${symbol}`),
};

// Strategy API
export const strategyApi = {
  getAll: () => api.get('/strategies'),
  get: (name) => api.get(`/strategies/${name}`),
  enable: (name) => api.post(`/strategies/${name}/enable`),
  disable: (name) => api.post(`/strategies/${name}/disable`),
  updateParams: (name, params) => api.put(`/strategies/${name}/params`, params),
  analyze: (symbol, strategy = 'ensemble') => api.get(`/strategies/analyze/${symbol}?strategy=${strategy}`),
  analyzeAll: (strategy = 'ensemble') => api.get(`/strategies/analyze?strategy=${strategy}`),
  runCycle: () => api.post('/strategies/run-cycle'),
};

// Watchlist API
export const watchlistApi = {
  get: () => api.get('/watchlist'),
  add: (symbol, notes = '') => api.post('/watchlist', { symbol, notes }),
  remove: (symbol) => api.delete(`/watchlist/${symbol}`),
  updateNotes: (symbol, notes) => api.put(`/watchlist/${symbol}/notes`, { notes }),
  bulkAdd: (symbols) => api.post('/watchlist/bulk', { symbols }),
  getSymbols: () => api.get('/watchlist/symbols'),
};

// Bot API
export const botApi = {
  getStatus: () => api.get('/bot/status'),
  start: () => api.post('/bot/start'),
  stop: () => api.post('/bot/stop'),
  runCycle: () => api.post('/bot/run-cycle'),
  getScheduler: () => api.get('/bot/scheduler'),
  pauseScheduler: () => api.post('/bot/scheduler/pause'),
  resumeScheduler: () => api.post('/bot/scheduler/resume'),
};

// Performance API
export const performanceApi = {
  get: () => api.get('/performance'),
  getSummary: () => api.get('/performance/summary'),
  getReturns: (period = 'all') => api.get(`/performance/returns?period=${period}`),
  getBenchmark: (benchmark = 'SPY') => api.get(`/performance/benchmark?benchmark=${benchmark}`),
  getTrades: () => api.get('/performance/trades'),
  getRisk: () => api.get('/performance/risk'),
};

// Backtest API
export const backtestApi = {
  run: (config) => api.post('/backtest/run', config),
  getStrategies: () => api.get('/backtest/strategies'),
  getStrategy: (name) => api.get(`/backtest/strategies/${name}`),
  health: () => api.get('/backtest/health'),
};

export default api;

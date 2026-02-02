import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = {};
  }

  connect() {
    if (this.socket?.connected) {
      return;
    }

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
      // Subscribe to portfolio updates
      this.subscribeToPortfolio(1);
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    // Set up event handlers
    this.socket.on('portfolio_update', (data) => {
      this.emit('portfolio_update', data);
    });

    this.socket.on('trade_executed', (data) => {
      this.emit('trade_executed', data);
    });

    this.socket.on('price_update', (data) => {
      this.emit('price_update', data);
    });

    this.socket.on('bot_status', (data) => {
      this.emit('bot_status', data);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  subscribeToPortfolio(portfolioId) {
    if (this.socket?.connected) {
      this.socket.emit('subscribe_portfolio', { portfolio_id: portfolioId });
    }
  }

  unsubscribeFromPortfolio(portfolioId) {
    if (this.socket?.connected) {
      this.socket.emit('unsubscribe_portfolio', { portfolio_id: portfolioId });
    }
  }

  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);

    return () => {
      this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
    };
  }

  off(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
    }
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach((callback) => callback(data));
    }
  }
}

const socketService = new SocketService();
export default socketService;
